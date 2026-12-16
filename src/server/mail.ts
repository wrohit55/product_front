/**
 * Verification emails. Without SMTP settings, the link is printed to the
 * terminal so you can test locally. Add a provider (e.g. Resend, Nodemailer)
 * here for production.
 */
export async function sendVerificationEmail(to: string, username: string, link: string) {
  console.log(`\n[mail] To: ${to}\n[mail] Hi ${username}, verify your email: ${link}\n`);
}
