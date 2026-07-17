"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  getProfileImageServerSnapshot,
  getProfileImageSnapshot,
  setProfileImage,
  subscribeToProfileImage,
} from "@/lib/profileImageStore";

type ProfileContextValue = {
  firstName: string;
  lastName: string;
  fullName: string;
  imageUrl: string | null;
  initials: string;
  setImageFromFile: (file: File) => Promise<void>;
  clearImage: () => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function ProfileProvider({
  firstName,
  lastName,
  children,
}: {
  firstName: string;
  lastName: string;
  children: ReactNode;
}) {
  // Shared by the navbar and the Home page, so picking a photo in either
  // place updates both.
  const imageUrl = useSyncExternalStore(
    subscribeToProfileImage,
    getProfileImageSnapshot,
    getProfileImageServerSnapshot,
  );

  const setImageFromFile = useCallback(async (file: File) => {
    setProfileImage(await readFileAsDataUrl(file));
  }, []);

  const clearImage = useCallback(() => setProfileImage(null), []);

  const value = useMemo<ProfileContextValue>(
    () => ({
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      imageUrl,
      initials: `${firstName.charAt(0)}${lastName.charAt(0)}`,
      setImageFromFile,
      clearImage,
    }),
    [firstName, lastName, imageUrl, setImageFromFile, clearImage],
  );

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
}
