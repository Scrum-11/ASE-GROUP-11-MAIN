export type CommitRecord = {
  githubUsername: string;
  date: string;
  sha: string;
};

export interface SourceAdapter {
  getCommits(repoOwner: string, repoName: string, since: string): Promise<CommitRecord[]>;
}