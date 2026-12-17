export default function LegalPage({ type }) {
  const isPrivacy = type === 'privacy';
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="card-surface p-8 sm:p-10 space-y-5">
        <h1 className="font-display text-3xl font-bold text-charcoal">
          {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
        </h1>
        <p className="text-xs text-charcoal-muted">Last updated: December 2026</p>
        {isPrivacy ? (
          <div className="space-y-4 text-sm leading-relaxed text-charcoal-muted">
            <p>
              AgriTech collects only the essential profile, farm listing, order fulfillment, and land
              leasing data required to connect buyers, farmers, and landowners securely.
            </p>
            <p>
              Passwords are encrypted using salted bcrypt hashing and sessions are authenticated via
              signed JSON Web Tokens (JWT). We never sell user contact data to third-party brokers.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm leading-relaxed text-charcoal-muted">
            <p>
              All produce listings, prices, stock quantities, and land lease terms are published directly
              by verified Farmers and Landowners.
            </p>
            <p>
              Buyers agree to provide accurate delivery addresses, and any fulfillment disputes may be
              logged via the integrated Complaint Management System for administrator resolution.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
