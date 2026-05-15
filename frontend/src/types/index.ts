export interface Block {
  id: number;
  rowIndex: number;
  colIndex: number;
  ownerId: string | null;
  ownerName: string | null;
  ownerColor: string | null;
  claimedAt: string | null;
}

export interface User {
  id: string;
  name: string;
  color: string;
  blocksClaimed: number;
  lastActive: string;
  createdAt: string;
}

export interface OnlineUser {
  id: string;
  name: string;
  color: string;
}

export interface ClaimResponse {
  success: boolean;
  message: string;
  block: Block | null;
  requesterId: string;
}

export interface CurrentUser {
  id: string;
  name: string;
  color: string;
}
