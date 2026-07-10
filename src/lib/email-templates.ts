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
<tr><td style="background:linear-gradient(135deg,${brand.primary},${brand.primaryLight});border-radius:16px 16px 0 0;padding:36px 32px;text-align:center">
<img src="https://himstar.in/logo-white.png" alt="${brand.name}" width="40" height="40" style="display:block;margin:0 auto 12px" />
<h1 style="margin:0;font-size:24px;font-weight:800;color:#fff;letter-spacing:-0.5px">${brand.name}</h1>
</td></tr>
<tr><td style="background:#fff;padding:36px 32px;border-radius:0 0 16px 16px">
${inner}
</td></tr>
<tr><td style="padding:24px 32px 0;text-align:center">
<p style="margin:0;font-size:12px;color:${brand.muted};line-height:1.6">You received this email because you have an account on ${brand.name}.<br/>If you did not request this, please ignore it.</p>
<p style="margin:12px 0 0;font-size:11px;color:${brand.muted}">&copy; ${new Date().getFullYear()} ${brand.name}. All rights reserved.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px auto">
<tr><td align="center" style="background:${brand.primary};border-radius:10px;padding:0">
<a href="${href}" style="display:inline-block;padding:15px 40px;font-size:15px;font-weight:700;color:#fff;text-decoration:none;border-radius:10px;letter-spacing:0.3px">${label}</a>
</td></tr>
</table>`;
}

function divider(): string {
  return `<hr style="border:0;height:1px;background:${brand.border};margin:24px 0" />`;
}

export function welcomeEmail(name: string, dashboardUrl: string): { html: string; text: string } {
  const html = layout(`
<h2 style="margin:0 0 6px;font-size:22px;font-weight:800;color:${brand.fg};letter-spacing:-0.3px">Welcome to ${brand.name}</h2>
<p style="margin:0 0 4px;font-size:15px;line-height:1.7;color:${brand.muted}">Hi <strong style="color:${brand.fg}">${name}</strong>,</p>
<p style="margin:0 0 4px;font-size:15px;line-height:1.7;color:${brand.muted}">Your account is ready. Explore contests, showcase your talent, and compete for rewards. Start your journey today.</p>
${button(dashboardUrl, "Go to Dashboard")}
${divider()}
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%">
<tr>
<td style="width:33%;text-align:center;padding:8px"><div style="font-size:24px;margin-bottom:4px">🏆</div><div style="font-size:12px;color:${brand.muted}">Compete</div></td>
<td style="width:33%;text-align:center;padding:8px"><div style="font-size:24px;margin-bottom:4px">⭐</div><div style="font-size:12px;color:${brand.muted}">Get discovered</div></td>
<td style="width:33%;text-align:center;padding:8px"><div style="font-size:24px;margin-bottom:4px">🎁</div><div style="font-size:12px;color:${brand.muted}">Win rewards</div></td>
</tr>
</table>
<p style="margin:16px 0 0;font-size:13px;color:${brand.muted}">If you did not create this account, please ignore this email.</p>
`.trim());
  return { html, text: `Welcome, ${name}! Your account has been created on ${brand.name}. Visit: ${dashboardUrl}` };
}

export function accountDeletedEmail(name: string): { html: string; text: string } {
  const html = layout(`
<h2 style="margin:0 0 6px;font-size:22px;font-weight:800;color:${brand.fg};letter-spacing:-0.3px">Account Deleted</h2>
<p style="margin:0 0 4px;font-size:15px;line-height:1.7;color:${brand.muted}">Hi <strong style="color:${brand.fg}">${name}</strong>,</p>
<p style="margin:0 0 4px;font-size:15px;line-height:1.7;color:${brand.muted}">Your ${brand.name} account has been permanently removed. All associated data has been deleted from our systems.</p>
<p style="margin:0;font-size:13px;color:${brand.muted}">If you believe this was done in error, please contact our support team.</p>
`.trim());
  return { html, text: `Hi ${name}, your ${brand.name} account has been permanently deleted.` };
}

export function contestLiveEmail(contestTitle: string, contestUrl: string): { html: string; text: string } {
  const html = layout(`
<h2 style="margin:0 0 6px;font-size:22px;font-weight:800;color:${brand.fg};letter-spacing:-0.3px">Contest is Live</h2>
<p style="margin:0 0 4px;font-size:15px;line-height:1.7;color:${brand.muted}">Great news —</p>
<p style="margin:0 0 4px;font-size:15px;line-height:1.7;color:${brand.muted}"><strong style="color:${brand.fg}">${contestTitle}</strong> is now open for registrations. Don't miss your chance to participate and showcase your talent.</p>
${button(contestUrl, "Register Now")}
<p style="margin:12px 0 0;font-size:13px;color:${brand.muted}">Spots are limited — register early.</p>
`.trim());
  return { html, text: `Contest "${contestTitle}" is now live! Register now: ${contestUrl}` };
}

export function verifyEmailEmail(name: string, verifyUrl: string): { html: string; text: string } {
  const html = layout(`
<h2 style="margin:0 0 6px;font-size:22px;font-weight:800;color:${brand.fg};letter-spacing:-0.3px">Verify your email</h2>
<p style="margin:0 0 4px;font-size:15px;line-height:1.7;color:${brand.muted}">Hi <strong style="color:${brand.fg}">${name}</strong>,</p>
<p style="margin:0 0 4px;font-size:15px;line-height:1.7;color:${brand.muted}">Welcome to ${brand.name}! Please confirm your email address to activate your account and get started.</p>
${button(verifyUrl, "Verify Email")}
<p style="margin:12px 0 0;font-size:13px;color:${brand.muted}">This link expires in 24 hours. If you did not sign up, please ignore this email.</p>
`.trim());
  return { html, text: `Verify your email: ${verifyUrl}` };
}

export function resetPasswordEmail(resetUrl: string): { html: string; text: string } {
  const html = layout(`
<h2 style="margin:0 0 6px;font-size:22px;font-weight:800;color:${brand.fg};letter-spacing:-0.3px">Reset your password</h2>
<p style="margin:0 0 4px;font-size:15px;line-height:1.7;color:${brand.muted}">We received a request to reset your ${brand.name} password. Click the button below to set a new one.</p>
${button(resetUrl, "Reset Password")}
<p style="margin:12px 0 0;font-size:13px;color:${brand.muted}">This link expires in 30 minutes. If you did not request this, you can safely ignore this email.</p>
`.trim());
  return { html, text: `Reset your password: ${resetUrl}` };
}
