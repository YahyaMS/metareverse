import { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      firstName: string
      lastName: string
      hasMedicalProfile: boolean
    } & DefaultSession["user"]
  }

  interface User {
    id: string
    firstName: string
    lastName: string
    hasMedicalProfile: boolean
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    firstName: string
    lastName: string
    hasMedicalProfile: boolean
  }
}