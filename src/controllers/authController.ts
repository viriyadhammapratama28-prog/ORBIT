import {
  AuthModel,
  DEMO_ACCOUNTS,
  UserProfile,
  UserContextData,
  formatUserRole,
} from "@/models/AuthModel";

export interface RegisterInput {
  name: string;
  email: string;
  role?: string;
  institution?: string;
  interestField?: string;
}

export class AuthController {
  static async getCurrentUser(): Promise<UserProfile | null> {
    return AuthModel.getCurrentUser();
  }

  static getDemoAccounts(): UserProfile[] {
    return AuthModel.getDemoAccounts();
  }

  static async loginWithDemo(accountId: string): Promise<UserProfile> {
    const fallbackDemo =
      DEMO_ACCOUNTS.find((a) => a.id === accountId) || DEMO_ACCOUNTS[0];
    const existing = await AuthModel.findUserById(fallbackDemo.id);
    const user = existing || fallbackDemo;
    await AuthModel.setCurrentUser(user);
    return user;
  }

  static async loginWithCredentials(
    email: string,
    password?: string
  ): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      return { success: false, error: "Mohon masukkan email atau username Anda." };
    }

    // Check if it matches any demo account by email
    const matchedDemo = DEMO_ACCOUNTS.find(
      (a) => a.email.toLowerCase() === cleanEmail.toLowerCase()
    );

    let user: UserProfile;

    if (matchedDemo) {
      const existing = await AuthModel.findUserById(matchedDemo.id);
      user = existing || matchedDemo;
    } else {
      const existingByEmail = await AuthModel.findUserByEmail(cleanEmail);
      if (existingByEmail) {
        user = existingByEmail;
      } else {
        // Create a simulated user profile from provided credentials (has not completed context yet)
        const usernamePart = cleanEmail.split("@")[0] || "Pengunjung";
        const formattedName = usernamePart
          .replace(/[._-]/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase());

        user = {
          id: `user-custom-${Date.now()}`,
          name: formattedName,
          email: cleanEmail,
          role: "Pengunjung / Belum Ada Konteks",
          institution: "Eksplorasi Mandiri",
          interestField: "Multi Disiplin",
          statusBadge: "Sesi Baru",
          hasCompletedContext: false,
        };
      }
    }

    await AuthModel.setCurrentUser(user);
    return { success: true, user };
  }

  static async register(
    input: RegisterInput
  ): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
    const cleanName = input.name.trim();
    const cleanEmail = input.email.trim();

    if (!cleanName) {
      return { success: false, error: "Mohon isi nama lengkap Anda." };
    }
    if (!cleanEmail) {
      return { success: false, error: "Mohon isi alamat email Anda." };
    }

    const newUser: UserProfile = {
      id: `user-reg-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      role: input.role?.trim() || "Calon Mahasiswa Baru",
      institution: input.institution?.trim() || "Belum ditentukan",
      interestField: input.interestField?.trim() || "Eksplorasi Umum",
      statusBadge: "Anggota Baru",
      hasCompletedContext: false, // Must fill 2-step context form first
    };

    await AuthModel.setCurrentUser(newUser);
    return { success: true, user: newUser };
  }

  static async updateContext(
    currentUser: UserProfile,
    contextData: UserContextData
  ): Promise<UserProfile> {
    const updated: UserProfile = {
      ...currentUser,
      ...contextData,
      hasCompletedContext: true,
    };
    // Re-format dynamic role
    updated.role = formatUserRole(updated);
    await AuthModel.setCurrentUser(updated);
    return updated;
  }

  static async logout(): Promise<void> {
    await AuthModel.clearCurrentUser();
  }
}
