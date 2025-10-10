import { NextResponse } from "next/server";
import Stripe from "stripe";
import prisma from "@/server/db";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  if (!sig)
    return NextResponse.json({ error: "No signature" }, { status: 400 });

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey)
    return NextResponse.json(
      { error: "Missing STRIPE_SECRET_KEY" },
      { status: 500 }
    );
  const stripe = new Stripe(secretKey);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET ?? ""
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const customerId =
        typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      const userSub = await prisma.subscription.findFirst({
        where: { stripeCustomerId: customerId },
      });
      if (!userSub) break;
      // Support both legacy snake_case and new camelCase typings without any
      const period = sub as unknown as {
        currentPeriodEnd?: number;
        current_period_end?: number;
      };
      const endUnix = period.currentPeriodEnd ?? period.current_period_end;
      await prisma.subscription.update({
        where: { id: userSub.id },
        data: {
          stripeSubscriptionId: sub.id,
          status: sub.status,
          currentPeriodEnd: endUnix ? new Date(endUnix * 1000) : new Date(),
        },
      });
      break;
    }
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const customerEmail: string | null =
        (session.customer_details?.email as string | null) ?? null;
      if (session.customer && customerEmail) {
        const customerId =
          typeof session.customer === "string"
            ? session.customer
            : session.customer.id;
        const user = await prisma.user.findUnique({
          where: { email: customerEmail },
        });
        if (user) {
          await prisma.subscription.upsert({
            where: { stripeCustomerId: customerId },
            update: {},
            create: {
              userId: user.id,
              stripeCustomerId: customerId,
              stripeSubscriptionId: "",
              priceId: process.env.STRIPE_PRICE_ID ?? "",
              status: "active",
              currentPeriodEnd: new Date(),
            },
          });
        }
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
