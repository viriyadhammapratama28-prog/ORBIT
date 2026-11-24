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
  static getCurrentUser(): UserProfile | null {
    return AuthModel.getCurrentUser();
  }

  static getDemoAccounts(): UserProfile[] {
    return AuthModel.getDemoAccounts();
  }

  static loginWithDemo(accountId: string): UserProfile {
    const found = DEMO_ACCOUNTS.find((a) => a.id === accountId) || DEMO_ACCOUNTS[0];
    AuthModel.setCurrentUser(found);
    return found;
  }

  static loginWithCredentials(
    email: string,
    password?: string
  ): { success: boolean; user?: UserProfile; error?: string } {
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
      user = matchedDemo;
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

    AuthModel.setCurrentUser(user);
    return { success: true, user };
  }

  static register(
    input: RegisterInput
  ): { success: boolean; user?: UserProfile; error?: string } {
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

    AuthModel.setCurrentUser(newUser);
    return { success: true, user: newUser };
  }

  static updateContext(
    currentUser: UserProfile,
    contextData: UserContextData
  ): UserProfile {
    const updated: UserProfile = {
      ...currentUser,
      ...contextData,
      hasCompletedContext: true,
    };
    // Re-format dynamic role
    updated.role = formatUserRole(updated);
    AuthModel.setCurrentUser(updated);
    return updated;
  }

  static logout(): void {
    AuthModel.clearCurrentUser();
  }
}
