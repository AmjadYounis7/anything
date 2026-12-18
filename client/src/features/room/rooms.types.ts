export enum RoomRole {
  Owner = "owner",
  Editor = "editor",
  Guest = "guest",
}

export enum RoomVisibility {
  Public = "public",
  Private = "private",
}

export class RoomMember {
  constructor(
    public userId: number,
    public role: RoomRole,
  ) {}
}

export class Room {
  constructor(
    public id: number,
    public createdBy: number,
    public name: string,
    public description: string | null,
    public mainLanguage: string,
    public visibility: RoomVisibility,
    public code: string,
    public createdAt: string,
    public updatedAt: string,
    public role: RoomRole,
    public members: RoomMember[],
  ) {}
}

export class RoomStats {
  constructor(
    public owned: number,
    public joined: number,
    public commentsThisWeek: number,
    public commentsOnYourRooms: number,
  ) {}
}
