export type GroupMember = {
  studentId: number;
  name: string;
  githubUsername: string;
};

export type DemoGroup = {
  groupId: number;
  name: string;
  repoOwner: string;
  repoName: string;
  members: GroupMember[];
};

export const demoGroup: DemoGroup = {
  groupId: 3,
  name: "Group 11",
  repoOwner: "Scrum-11",
  repoName: "ASE-GROUP-11-MAIN",
  members: [
    { studentId: 12, name: "Wais Muradi", githubUsername: "wais-12" },
    { studentId: 15, name: "Mario Ghiulea", githubUsername: "MarioGhiuleaa" },
    { studentId: 18, name: "Mikey Dodson", githubUsername: "mikdmassive" },
  ],
};