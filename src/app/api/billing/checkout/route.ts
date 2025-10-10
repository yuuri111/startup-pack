import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getServerSession } from "next-auth";
import authConfig from "@/auth.config";
import prisma from "@/server/db";

export async function POST() {
  const session = await getServerSession(authConfig);
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey)
    return NextResponse.json(
      { error: "Missing STRIPE_SECRET_KEY" },
      { status: 500 }
    );
  const stripe = new Stripe(secretKey);
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user)
    return NextResponse.json({ error: "User not found" }, { status: 404 });

  let customerId: string | null = null;
  const existing = await prisma.subscription.findFirst({
    where: { userId: user.id },
  });
  if (existing) customerId = existing.stripeCustomerId;

  if (!customerId) {
    const customer = await stripe.customers.create({ email: user.email });
    customerId = customer.id;
  }

  const priceId = process.env.STRIPE_PRICE_ID;
  if (!priceId)
    return NextResponse.json(
      { error: "Missing STRIPE_PRICE_ID" },
      { status: 500 }
    );

  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXTAUTH_URL}/dashboard?checkout=success`,
    cancel_url: `${process.env.NEXTAUTH_URL}/billing?checkout=cancel`,
  });

  return NextResponse.json({ url: checkout.url }, { status: 201 });
}
