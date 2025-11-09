export interface Member {
  id: string;
  serial: number;
  name: string;
  dob: string; // YYYY-MM-DD
  joiningDate: string; // YYYY-MM-DD
  email: string;
  password: string;
}

export interface Message {
  id: number;
  senderId: string; // 'admin' or member.id
  senderName: string;
  text: string;
  timestamp: string;
  read: boolean;
}