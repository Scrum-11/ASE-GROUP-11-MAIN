import { CommitRecord, SourceAdapter } from "./sourceAdapter";

export class MockAdapter implements SourceAdapter {
  constructor(
    private commits: CommitRecord[],
    private shouldFail = false,
  ) {}

  async getCommits(): Promise<CommitRecord[]> {
    if (this.shouldFail) {
      throw new Error("GitHub is unavailable");
    }
    return this.commits;
  }
}