const brand = {
  name: "Himstar",
  primary: "#8b5cf6",
  primaryLight: "#a855f7",
  primaryDark: "#7c3aed",
  gold: "#fbbf24",
  bg: "#f4f4f5",
  fg: "#18181b",
  muted: "#71717a",
  border: "#e4e4e7",
};

function layout(inner: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:${brand.bg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${brand.bg};min-height:100vh">
<tr><td align="center" style="padding:40px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%">
<tr><td style="background:linear-gradient(135deg,${brand.primary},${brand.primaryLight});border-radius:12px 12px 0 0;padding:28px 32px;text-align:center">
<h1 style="margin:0;font-size:22px;font-weight:800;color:#fff;letter-spacing:-0.3px">${brand.name}</h1>
</td></tr>
<tr><td style="background:#fff;padding:32px;border-radius:0 0 12px 12px">
${inner}
</td></tr>
<tr><td style="padding:20px 32px 0;text-align:center">
<p style="margin:0;font-size:12px;color:${brand.muted}">&copy; ${new Date().getFullYear()} ${brand.name}. All rights reserved.</p>
<p style="margin:8px 0 0;font-size:11px;color:${brand.muted}">This is an automated message. Please do not reply to this email.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px auto">
<tr><td align="center" style="background:${brand.primary};border-radius:8px;padding:0">
<a href="${href}" style="display:inline-block;padding:14px 36px;font-size:15px;font-weight:700;color:#fff;text-decoration:none;border-radius:8px;letter-spacing:0.2px">${label}</a>
</td></tr>
</table>`;
}

export function welcomeEmail(name: string, dashboardUrl: string): { html: string; text: string } {
  const html = layout(`
<h2 style="margin:0 0 8px;font-size:20px;font-weight:700;color:${brand.fg}">Welcome, ${name}!</h2>
<p style="margin:0 0 6px;font-size:15px;line-height:1.6;color:${brand.muted}">Your account has been created on <strong style="color:${brand.fg}">${brand.name}</strong>. You can now explore contests, register, and start your journey.</p>
${button(dashboardUrl, "Go to Dashboard")}
<p style="margin:12px 0 0;font-size:13px;color:${brand.muted}">If you did not create this account, please ignore this email.</p>
`.trim());
  return { html, text: `Welcome, ${name}! Your account has been created on ${brand.name}. Visit: ${dashboardUrl}` };
}

export function accountDeletedEmail(name: string): { html: string; text: string } {
  const html = layout(`
<h2 style="margin:0 0 8px;font-size:20px;font-weight:700;color:${brand.fg}">Account Deleted</h2>
<p style="margin:0 0 6px;font-size:15px;line-height:1.6;color:${brand.muted}">Hi ${name}, your <strong style="color:${brand.fg}">${brand.name}</strong> account has been permanently deleted. All associated data has been removed from our systems.</p>
<p style="margin:0;font-size:13px;color:${brand.muted}">If you believe this was done in error, please contact our support team.</p>
`.trim());
  return { html, text: `Hi ${name}, your ${brand.name} account has been permanently deleted.` };
}

export function contestLiveEmail(contestTitle: string, contestUrl: string): { html: string; text: string } {
  const html = layout(`
<h2 style="margin:0 0 8px;font-size:20px;font-weight:700;color:${brand.fg}">Contest is Live! 🚀</h2>
<p style="margin:0 0 6px;font-size:15px;line-height:1.6;color:${brand.muted}"><strong style="color:${brand.fg}">${contestTitle}</strong> is now open for registrations. Don't miss your chance to participate and showcase your talent.</p>
${button(contestUrl, "View Contest")}
<p style="margin:12px 0 0;font-size:13px;color:${brand.muted}">Hurry — spots fill up fast!</p>
`.trim());
  return { html, text: `Contest "${contestTitle}" is now live! Register now: ${contestUrl}` };
}

export function verifyEmailEmail(name: string, verifyUrl: string): { html: string; text: string } {
  const html = layout(`
<h2 style="margin:0 0 8px;font-size:20px;font-weight:700;color:${brand.fg}">Verify your email</h2>
<p style="margin:0 0 6px;font-size:15px;line-height:1.6;color:${brand.muted}">Hi ${name}, welcome to <strong style="color:${brand.fg}">${brand.name}</strong>! Please verify your email address to get started.</p>
${button(verifyUrl, "Verify Email")}
<p style="margin:12px 0 0;font-size:13px;color:${brand.muted}">This link expires in 24 hours.</p>
`.trim());
  return { html, text: `Verify your email: ${verifyUrl}` };
}

export function resetPasswordEmail(resetUrl: string): { html: string; text: string } {
  const html = layout(`
<h2 style="margin:0 0 8px;font-size:20px;font-weight:700;color:${brand.fg}">Reset your password</h2>
<p style="margin:0 0 6px;font-size:15px;line-height:1.6;color:${brand.muted}">We received a request to reset your <strong style="color:${brand.fg}">${brand.name}</strong> password. Click below to set a new one.</p>
${button(resetUrl, "Reset Password")}
<p style="margin:12px 0 0;font-size:13px;color:${brand.muted}">This link expires in 30 minutes. If you did not request this, ignore this email.</p>
`.trim());
  return { html, text: `Reset your password: ${resetUrl}` };
}
