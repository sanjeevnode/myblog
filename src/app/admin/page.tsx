import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import {
  getAdminStats,
  getAllUsers,
  getRecentComments,
  getPendingRestorationRequests,
} from "@/lib/admin/queries";
import { getPostIndex } from "@/lib/posts/queries";
import { topicOf, topicStyle } from "@/lib/posts/topics";
import { SiteHeader } from "@/components/layout/site-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AdminDeleteCommentButton,
  AdminDeletePostButton,
  ToggleUserActiveButton,
} from "@/components/admin/admin-buttons";
import { cn, formatDate, shell } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="mb-3 text-3xl">{title}</h2>
      {children}
    </section>
  );
}

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || !(await isAdmin(user))) redirect("/");

  const [stats, users, posts, comments, restorations] = await Promise.all([
    getAdminStats(),
    getAllUsers(),
    getPostIndex(),
    getRecentComments(),
    getPendingRestorationRequests(),
  ]);

  const totals = [
    ["Posts", stats.totalPosts],
    ["Likes", stats.totalLikes],
    ["Comments", stats.totalComments],
    ["Users", stats.totalUsers],
  ] as const;

  return (
    <>
      <SiteHeader user={user} />
      <main id="main" className={cn(shell, "pb-14 pt-8")}>
        <h1 className="text-5xl">Admin</h1>

        <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {totals.map(([name, value]) => (
            <div key={name} className="flex flex-col-reverse justify-end bg-muted p-5">
              <dt>{name}</dt>
              <dd className="font-heading text-5xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>

        <Section title="Last 6 weeks">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Week of</TableHead>
                  <TableHead>Posts</TableHead>
                  <TableHead>Likes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.weeklyTrend.map((w) => (
                  <TableRow key={w.weekStart}>
                    <TableCell>{formatDate(w.weekStart)}</TableCell>
                    <TableCell>{w.posts}</TableCell>
                    <TableCell>{w.likes}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Section>

        {restorations.length > 0 && (
          <Section title="People asking for their account back">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Requested</TableHead>
                    <TableHead><span className="sr-only">Action</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {restorations.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>{r.displayName} ({r.email})</TableCell>
                      <TableCell>{formatDate(r.requestedAt)}</TableCell>
                      <TableCell>
                        <ToggleUserActiveButton uid={r.uid} makeActive label="Switch on" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Section>
        )}

        <Section title="Users">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead><span className="sr-only">Action</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.uid}>
                    <TableCell>{u.displayName}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.role}</TableCell>
                    <TableCell>{u.isActive ? "On" : "Switched off"}</TableCell>
                    <TableCell>
                      {u.uid !== user.uid && (
                        <ToggleUserActiveButton
                          uid={u.uid}
                          makeActive={!u.isActive}
                          label={u.isActive ? "Switch off" : "Switch on"}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Section>

        <Section title="Recent posts">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Topic</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead><span className="sr-only">Action</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posts.slice(0, 30).map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Link href={`/post/${p.id}`} className="underline underline-offset-4">{p.title}</Link>
                    </TableCell>
                    <TableCell>
                      <span style={topicStyle(topicOf(p))} className="whitespace-nowrap bg-topic px-2.5 py-1">
                        {topicOf(p).name}
                      </span>
                    </TableCell>
                    <TableCell>{p.authorName}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatDate(p.createdAt)}</TableCell>
                    <TableCell><AdminDeletePostButton postId={p.id} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Section>

        <Section title="Recent comments">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Author</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead><span className="sr-only">Action</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comments.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.authorName}</TableCell>
                    <TableCell className="min-w-[24ch] max-w-prose [overflow-wrap:anywhere]">{c.content}</TableCell>
                    <TableCell className="whitespace-nowrap">{c.createdAt && formatDate(c.createdAt)}</TableCell>
                    <TableCell><AdminDeleteCommentButton commentId={c.id} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Section>
      </main>
    </>
  );
}
