# Graph Report - himstar  (2026-07-05)

## Corpus Check
- 325 files · ~1,197,621 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 860 nodes · 1420 edges · 21 communities detected
- Extraction: 43% EXTRACTED · 57% INFERRED · 0% AMBIGUOUS · INFERRED: 813 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]

## God Nodes (most connected - your core abstractions)
1. `getDb()` - 118 edges
2. `jsonError()` - 79 edges
3. `jsonOk()` - 78 edges
4. `getCurrentUser()` - 67 edges
5. `assertDomain()` - 67 edges
6. `requirePermission()` - 66 edges
7. `setStatus()` - 44 edges
8. `PATCH()` - 24 edges
9. `writeAuditLog()` - 14 edges
10. `registerUser()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `insertAchievementDefinition()` --calls--> `getDb()`  [INFERRED]
  src\domains\achievements\repositories\achievement-repository.ts → src\lib\db.ts
- `countReferralEventsByReferrer()` --calls--> `getDb()`  [INFERRED]
  src\domains\referrals\repositories\referral-repository.ts → src\lib\db.ts
- `middleware()` --calls--> `getClientIp()`  [INFERRED]
  src\middleware.ts → src\lib\security.ts
- `middleware()` --calls--> `checkRateLimit()`  [INFERRED]
  src\middleware.ts → src\lib\security.ts
- `AdminLayout()` --calls--> `requirePageRole()`  [INFERRED]
  src\app\admin\layout.tsx → src\lib\page-auth.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (76): GET(), POST(), GET(), GET(), POST(), POST(), GET(), GET() (+68 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (52): load(), loadAudit(), load(), deleteContest(), load(), loadContests(), transition(), handleCreateUser() (+44 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (73): getDb(), getMongoClient(), getRazorpayClient(), getRedisClient(), GET(), insertVideoComment(), listVisibleVideoComments(), updateVideoCommentStatus() (+65 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (70): DELETE(), writeAuditLog(), createPlainToken(), hashToken(), getTransporter(), sendEmail(), assertDomain(), DomainError (+62 more)

### Community 4 - "Community 4"
Cohesion: 0.1
Nodes (15): PATCH(), findContestCategoryBySlug(), insertContestCategory(), updateContestCategory(), insertRewardRule(), listRewardRules(), updateRewardRuleStatus(), GET() (+7 more)

### Community 5 - "Community 5"
Cohesion: 0.16
Nodes (14): findWalletById(), findWithdrawalById(), insertWithdrawalRequest(), listWalletLedgerEntries(), listWallets(), listWithdrawalRequests(), updateWalletBalance(), updateWithdrawalRequest() (+6 more)

### Community 6 - "Community 6"
Cohesion: 0.24
Nodes (10): GET(), insertAchievementDefinition(), isAchievementUnlocked(), listAchievementDefinitions(), listUserAchievements(), unlockAchievement(), checkAndUnlock(), getAllDefinitions() (+2 more)

### Community 7 - "Community 7"
Cohesion: 0.27
Nodes (10): countReferralEventsByReferrer(), findReferralCode(), findReferralCodeByUser(), insertReferralCode(), insertReferralEvent(), listReferralEventsByReferrer(), claimReferral(), generateCode() (+2 more)

### Community 8 - "Community 8"
Cohesion: 0.27
Nodes (9): assertSameOriginRequest(), checkRateLimit(), getClientIp(), isUnsafeMethod(), toSecurityResponse(), awaitJsonError(), getStatus(), middleware() (+1 more)

### Community 9 - "Community 9"
Cohesion: 0.18
Nodes (6): GET(), POST(), POST(), POST(), clearSessionCookie(), setSessionCookie()

### Community 10 - "Community 10"
Cohesion: 0.29
Nodes (8): findStreakRecord(), insertStreakRecord(), listRecentStreakRecords(), getStreak(), recordActivity(), today(), yesterday(), GET()

### Community 11 - "Community 11"
Cohesion: 0.2
Nodes (3): handleSubmit(), DashboardRouterPage(), getRoleDashboardPath()

### Community 12 - "Community 12"
Cohesion: 0.22
Nodes (6): getS3Client(), insertVideo(), createKycUploadUrl(), validateVideoUpload(), createVideoUploadUrl(), submitVideo()

### Community 13 - "Community 13"
Cohesion: 0.2
Nodes (5): AdminLayout(), JudgePage(), requirePageRole(), ParticipantLayout(), ViewerPage()

### Community 14 - "Community 14"
Cohesion: 0.25
Nodes (2): comment(), loadComments()

### Community 15 - "Community 15"
Cohesion: 0.28
Nodes (6): GET(), POST(), insertAnnouncement(), listAnnouncements(), listPublishedAnnouncements(), updateAnnouncementStatus()

### Community 16 - "Community 16"
Cohesion: 0.36
Nodes (5): formatSize(), handleSubmit(), loadVideos(), uploadToS3(), validateAndSet()

### Community 17 - "Community 17"
Cohesion: 0.57
Nodes (7): accountDeletedEmail(), button(), contestLiveEmail(), layout(), resetPasswordEmail(), verifyEmailEmail(), welcomeEmail()

### Community 18 - "Community 18"
Cohesion: 0.36
Nodes (6): findLatestKycByUserId(), insertKycRequest(), reviewKycRequest(), updateUserKycStatus(), reviewKyc(), submitKyc()

### Community 19 - "Community 19"
Cohesion: 0.47
Nodes (3): loadAnnouncements(), submit(), update()

### Community 20 - "Community 20"
Cohesion: 0.33
Nodes (2): ThemeToggle(), useEffect()

## Knowledge Gaps
- **Thin community `Community 14`** (9 nodes): `comment()`, `copyShare()`, `load()`, `loadAll()`, `loadComments()`, `message()`, `readFeedQuery()`, `vote()`, `vote-support-page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 20`** (6 nodes): `readStoredTheme()`, `ThemeToggle()`, `theme-toggle.tsx`, `workspace.tsx`, `handleKeyDown()`, `useEffect()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getCurrentUser()` connect `Community 0` to `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 9`, `Community 10`, `Community 11`, `Community 13`, `Community 15`?**
  _High betweenness centrality (0.223) - this node is a cross-community bridge._
- **Why does `setStatus()` connect `Community 1` to `Community 16`, `Community 11`?**
  _High betweenness centrality (0.205) - this node is a cross-community bridge._
- **Why does `DashboardRouterPage()` connect `Community 11` to `Community 0`?**
  _High betweenness centrality (0.190) - this node is a cross-community bridge._
- **Are the 116 inferred relationships involving `getDb()` (e.g. with `GET()` and `insertAchievementDefinition()`) actually correct?**
  _`getDb()` has 116 INFERRED edges - model-reasoned connections that need verification._
- **Are the 78 inferred relationships involving `jsonError()` (e.g. with `GET()` and `GET()`) actually correct?**
  _`jsonError()` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Are the 77 inferred relationships involving `jsonOk()` (e.g. with `GET()` and `GET()`) actually correct?**
  _`jsonOk()` has 77 INFERRED edges - model-reasoned connections that need verification._
- **Are the 66 inferred relationships involving `getCurrentUser()` (e.g. with `GET()` and `GET()`) actually correct?**
  _`getCurrentUser()` has 66 INFERRED edges - model-reasoned connections that need verification._