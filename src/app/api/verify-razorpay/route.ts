
import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { razorpay } from "@/lib/payments";

export async function POST(req: Request) {
  try {
    const b = await req.json();
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (
      !secret ||
      !razorpay ||
      !b.orderId ||
      !b.razorpay_order_id ||
      !b.razorpay_payment_id ||
      !b.razorpay_signature
    ) {
      return NextResponse.json(
        { error: "Missing payment details" },
        { status: 400 }
      );
    }

    // Verify Razorpay payment signature.
    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${b.razorpay_order_id}|${b.razorpay_payment_id}`)
      .digest("hex");

    const received = String(b.razorpay_signature);
    const expectedBuffer = Buffer.from(expected, "hex");
    const receivedBuffer = Buffer.from(received, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return NextResponse.json(
        { error: "Invalid payment signature" },
        { status: 400 }
      );
    }

    // Retrieve actual payment status directly from Razorpay.
    const payment = await razorpay.payments.fetch(
      b.razorpay_payment_id
    );

    if (
      payment.status !== "captured" ||
      payment.order_id !== b.razorpay_order_id ||
      payment.currency !== "INR"
    ) {
      return NextResponse.json(
        { error: "Payment is not captured or details do not match" },
        { status: 400 }
      );
    }

    const result = await db.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: String(b.orderId) },
        include: { items: true },
      });

      if (!order) {
        throw new Error("Order not found");
      }

      // Verify the amount matches the original order.
      if (payment.amount !== order.amount * 100) {
        throw new Error("Payment amount mismatch");
      }

      // Prevent duplicate stock deductions.
      if (
        order.status === "PAID" &&
        order.paymentReference === b.razorpay_payment_id
      ) {
        return "already_processed";
      }

      if (
        order.status !== "PENDING" ||
        order.paymentReference !== b.razorpay_order_id
      ) {
        throw new Error("Order mismatch or already processed");
      }

      const updated = await tx.order.updateMany({
        where: {
          id: order.id,
          status: "PENDING",
          paymentReference: b.razorpay_order_id,
        },
        data: {
          status: "PAID",
          paymentReference: b.razorpay_payment_id,
        },
      });

      if (updated.count !== 1) {
        throw new Error("Order already processed");
      }

      for (const item of order.items) {
        const stockUpdate = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        if (stockUpdate.count !== 1) {
          throw new Error("Insufficient stock");
        }
      }

      return "processed";
    });

    return NextResponse.json({
      ok: true,
      alreadyProcessed: result === "already_processed",
    });

  } catch (error) {
    console.error("RAZORPAY VERIFICATION ERROR:", error);

    return NextResponse.json(
      { error: "Payment verification failed" },
      { status: 400 }
    );
  }
}
