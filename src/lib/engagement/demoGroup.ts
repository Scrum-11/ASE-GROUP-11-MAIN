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
  name: "Group 3 – Team Orion",
  repoOwner: "Scrum-11",
  repoName: "ASE-GROUP-11-MAIN",
  members: [
    { studentId: 12, name: "Sam Patel", githubUsername: "sam-patel" },
    { studentId: 15, name: "Amira Khan", githubUsername: "amira-khan" },
    { studentId: 18, name: "Leo Novak", githubUsername: "leo-novak" },
  ],
};