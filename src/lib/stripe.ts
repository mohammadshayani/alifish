import Stripe from 'stripe';

let stripeInstance: Stripe | null = null;

function getStripe(): Stripe {
    if (!stripeInstance) {
        const key = process.env.STRIPE_SECRET_KEY;
        if (!key) {
            throw new Error('Missing STRIPE_SECRET_KEY environment variable');
        }
        stripeInstance = new Stripe(key, {
            typescript: true,
        });
    }
    return stripeInstance;
}

// Export both the lazy getter and a direct reference for convenience
export const stripe = {
    get checkout() {
        return getStripe().checkout;
    },
    get webhooks() {
        return getStripe().webhooks;
    },
};

export { getStripe };
