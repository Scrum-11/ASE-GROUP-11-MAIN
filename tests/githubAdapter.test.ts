import { GitHubAdapter } from "../src/lib/engagement/adapters/githubAdapter";

function fakeFetch(pages: unknown[][], status = 200) {
  let call = 0;
  const calls: { url: string; headers: Record<string, string> }[] = [];
  const fn = async (url: string | URL, init?: RequestInit) => {
    calls.push({
      url: String(url),
      headers: (init?.headers ?? {}) as Record<string, string>,
    });
    const body = pages[call] ?? [];
    call++;
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    };
  };
  return { fn: fn as unknown as typeof fetch, calls };
}

function commit(login: string | null, isoDate: string, sha: string) {
  return {
    sha,
    author: login ? { login } : null,
    commit: { author: { name: "Someone", date: isoDate } },
  };
}

describe("GitHubAdapter (FR-14, US-S5-01)", () => {
  it("maps GitHub commits to CommitRecords with a plain date", async () => {
    const { fn } = fakeFetch([
      [
        commit("sam-patel", "2026-11-03T09:14:00Z", "aaa111"),
        commit("amira-khan", "2026-11-03T18:02:00Z", "bbb222"),
      ],
    ]);
    const adapter = new GitHubAdapter(undefined, fn);

    const result = await adapter.getCommits("Scrum-11", "ASE-GROUP-11-MAIN", "2026-11-01");

    expect(result).toEqual([
      { githubUsername: "sam-patel", date: "2026-11-03", sha: "aaa111" },
      { githubUsername: "amira-khan", date: "2026-11-03", sha: "bbb222" },
    ]);
  });

  it("asks GitHub only for commits after the since date", async () => {
    const { fn, calls } = fakeFetch([[]]);
    const adapter = new GitHubAdapter(undefined, fn);

    await adapter.getCommits("Scrum-11", "ASE-GROUP-11-MAIN", "2026-11-01");

    expect(calls[0].url).toContain("/repos/Scrum-11/ASE-GROUP-11-MAIN/commits");
    expect(calls[0].url).toContain("since=2026-11-01T00%3A00%3A00Z");
  });

  it("keeps requesting pages until a short page arrives", async () => {
    const full = Array.from({ length: 100 }, (_, i) =>
      commit("sam-patel", "2026-11-03T09:00:00Z", `sha${i}`),
    );
    const { fn, calls } = fakeFetch([full, [commit("leo-novak", "2026-11-04T09:00:00Z", "last")]]);
    const adapter = new GitHubAdapter(undefined, fn);

    const result = await adapter.getCommits("Scrum-11", "ASE-GROUP-11-MAIN", "2026-11-01");

    expect(calls).toHaveLength(2);
    expect(result).toHaveLength(101);
  });

  it("sends the token when one is configured", async () => {
    const { fn, calls } = fakeFetch([[]]);
    const adapter = new GitHubAdapter("test-token-123", fn);

    await adapter.getCommits("Scrum-11", "ASE-GROUP-11-MAIN", "2026-11-01");

    expect(calls[0].headers.Authorization).toBe("Bearer test-token-123");
  });

  it("does not send an Authorization header when there is no token", async () => {
    const { fn, calls } = fakeFetch([[]]);
    const adapter = new GitHubAdapter(undefined, fn);

    await adapter.getCommits("Scrum-11", "ASE-GROUP-11-MAIN", "2026-11-01");

    expect(calls[0].headers.Authorization).toBeUndefined();
  });

  it("throws a clear error when the repository is not reachable", async () => {
    const { fn } = fakeFetch([[]], 404);
    const adapter = new GitHubAdapter(undefined, fn);

    await expect(
      adapter.getCommits("Scrum-11", "does-not-exist", "2026-11-01"),
    ).rejects.toThrow("not found or not accessible");
  });

  it("ignores commits GitHub cannot attribute to an account", async () => {
    const { fn } = fakeFetch([
      [commit(null, "2026-11-03T09:00:00Z", "ccc333"), commit("sam-patel", "2026-11-03T10:00:00Z", "ddd444")],
    ]);
    const adapter = new GitHubAdapter(undefined, fn);

    const result = await adapter.getCommits("Scrum-11", "ASE-GROUP-11-MAIN", "2026-11-01");

    expect(result).toEqual([{ githubUsername: "sam-patel", date: "2026-11-03", sha: "ddd444" }]);
  });
});