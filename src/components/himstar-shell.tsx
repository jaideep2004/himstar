"use client";

import {
  AccountBalanceWallet,
  AdminPanelSettings,
  Analytics,
  AssignmentTurnedIn,
  Balance,
  CheckCircle,
  EmojiEvents,
  Gavel,
  Groups,
  NotificationsActive,
  PlayCircle,
  Security,
  Shield,
  Speed,
  Videocam,
} from "@mui/icons-material";
import type { SvgIconComponent } from "@mui/icons-material";
import {
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import Link from "next/link";

const modules: Array<[string, SvgIconComponent]> = [
  ["Auth & KYC", Security],
  ["Contest Engine", EmojiEvents],
  ["Rounds", AssignmentTurnedIn],
  ["Video Moderation", Videocam],
  ["Voting", Groups],
  ["Judge Panel", Gavel],
  ["Leaderboard", Analytics],
  ["Wallet Ledger", AccountBalanceWallet],
  ["Notifications", NotificationsActive],
  ["Audit Logs", Shield],
];

const stats = [
  ["Contest source", "MongoDB"],
  ["Payments", "Webhook verified"],
  ["Weights", "Configurable"],
  ["State", "Live APIs"],
];

const roundCapabilities = [
  ["Registration", "open/closed lifecycle", 80, 20],
  ["Scoring", "vote + judge weighting", 80, 20],
  ["Results", "snapshot-based ranking", 100, 0],
];

const flows = [
  ["Register", "Email/Google login, JWT cookie, unique email/phone"],
  ["KYC", "Aadhaar upload, admin review, approval/resubmit"],
  ["Enroll", "Eligibility check, Razorpay order, webhook verified payment"],
  ["Upload", "30-90 sec video, S3 storage, admin moderation"],
  ["Compete", "Public vote, judge score, round elimination"],
  ["Reward", "Winner page, prize credit, immutable wallet ledger"],
];

export function HimstarShell() {
  return (
    <Box className="app-shell">
      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={4}>
          <Paper className="hero-panel" elevation={0}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={4}>
              <Box sx={{ flex: 1 }}>
                <Chip label="Next.js fullstack MVP" className="signal-chip" />
                <Typography variant="h1" className="hero-title">
                  HIMSTAR PLATFORM
                </Typography>
                <Typography className="hero-copy">
                  Contest OS for KYC, paid entries, moderated videos, round
                  elimination, judge scoring, live rankings, wallet rewards, and
                  admin control.
                </Typography>
                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{ flexWrap: "wrap", mt: 3 }}
                >
                  <Button
                    component={Link}
                    href="/admin"
                    variant="contained"
                    startIcon={<AdminPanelSettings />}
                  >
                    Admin
                  </Button>
                  <Button component={Link} href="/contests" startIcon={<PlayCircle />}>
                    Contests
                  </Button>
                  <Button component={Link} href="/judge" startIcon={<Gavel />}>
                    Judge
                  </Button>
                </Stack>
              </Box>
              <Box className="control-board">
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <Speed color="success" />
                    <Typography sx={{ fontWeight: 800 }}>State machine live</Typography>
                  </Stack>
                  {stats.map(([label, value]) => (
                    <Box key={label} className="metric-row">
                      <Typography>{label}</Typography>
                      <Typography sx={{ fontWeight: 800 }}>{value}</Typography>
                    </Box>
                  ))}
                  <Divider />
                  <Typography variant="caption" color="text.secondary">
                    Round weights override contest defaults when configured.
                  </Typography>
                </Stack>
              </Box>
            </Stack>
          </Paper>

          <Grid container spacing={2}>
            {modules.map(([label, Icon]) => (
              <Grid key={label} size={{ xs: 6, md: 2.4 }}>
                <Paper className="module-card" elevation={0}>
                  <Icon color="primary" />
                  <Typography sx={{ fontWeight: 800 }}>{label}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 7 }}>
              <Paper className="section-panel" elevation={0}>
                <Typography variant="h2">Platform Flow</Typography>
                <Stack spacing={1.5} sx={{ mt: 2 }}>
                  {flows.map(([title, detail], index) => (
                    <Box key={title} className="flow-row">
                      <Box className="flow-index">{index + 1}</Box>
                      <Box>
                        <Typography sx={{ fontWeight: 900 }}>{title}</Typography>
                        <Typography color="text.secondary">{detail}</Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, md: 5 }}>
              <Paper className="section-panel" elevation={0}>
                <Typography variant="h2">Rounds</Typography>
                <Stack spacing={2} sx={{ mt: 2 }}>
                  {roundCapabilities.map(([title, detail, voteWeight, judgeWeight]) => (
                    <Box key={String(title)} className="round-card">
                      <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                        <Typography sx={{ fontWeight: 900 }}>{title}</Typography>
                        <Chip size="small" label="supported" />
                      </Stack>
                      <Typography color="text.secondary">{detail}</Typography>
                      <LinearProgress
                        variant="determinate"
                        value={Number(voteWeight)}
                        sx={{ mt: 1.5, height: 8, borderRadius: 8 }}
                      />
                      <Typography variant="caption">
                        Vote {voteWeight}% / Judge {judgeWeight}%
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            </Grid>
          </Grid>

          <Paper className="ledger-strip" elevation={0}>
            <Balance color="success" />
            <Typography sx={{ fontWeight: 900 }}>Immutable wallet ledger active</Typography>
            <Typography color="text.secondary">
              Prize, refund, entry fee, withdrawal events append only. No
              mutation path in domain service.
            </Typography>
            <CheckCircle color="success" />
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
}
