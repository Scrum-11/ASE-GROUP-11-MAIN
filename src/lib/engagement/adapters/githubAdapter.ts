import { CommitRecord, SourceAdapter } from "./sourceAdapter";

type GitHubCommit = {
  sha: string;
  author: { login: string } | null;
  commit: { author: { name: string; date: string } | null } | null;
};

const PER_PAGE = 100;

export class GitHubAdapter implements SourceAdapter {
  constructor(
    private token: string | undefined = process.env.GITHUB_TOKEN,
    private fetchFn: typeof fetch = fetch,
    private maxPages = 10,
  ) {}

  async getCommits(
    repoOwner: string,
    repoName: string,
    since: string,
  ): Promise<CommitRecord[]> {
    const sinceIso = since.length === 10 ? `${since}T00:00:00Z` : since;
    const records: CommitRecord[] = [];

    for (let page = 1; page <= this.maxPages; page++) {
      const url =
        `https://api.github.com/repos/${encodeURIComponent(repoOwner)}/${encodeURIComponent(repoName)}/commits` +
        `?since=${encodeURIComponent(sinceIso)}&per_page=${PER_PAGE}&page=${page}`;

      const response = await this.fetchFn(url, { headers: this.headers() });

      if (!response.ok) {
        throw new Error(this.describeFailure(response.status, repoOwner, repoName));
      }

      const batch = (await response.json()) as GitHubCommit[];

      for (const item of batch) {
        const username = item.author?.login;
        const isoDate = item.commit?.author?.date;
        if (!username || !isoDate) continue;
        records.push({ githubUsername: username, date: isoDate.slice(0, 10), sha: item.sha });
      }

      if (batch.length < PER_PAGE) break;
    }

    return records;
  }

  private headers(): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    return headers;
  }

  private describeFailure(status: number, repoOwner: string, repoName: string): string {
    if (status === 404) {
      return `Repository ${repoOwner}/${repoName} not found or not accessible`;
    }
    if (status === 401) {
      return "GitHub rejected the access token";
    }
    if (status === 403 || status === 429) {
      return "GitHub rate limit reached; collection will retry on the next run";
    }
    return `GitHub returned an unexpected status ${status}`;
  }
}