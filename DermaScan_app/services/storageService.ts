import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { FIREBASE_STORAGE } from "../firebaseConfig";

export const uploadImage = async (uri: string, userId: string, imageName: string): Promise<string | null> => {
  try {
    // 1. Convert URI to Blob
    const response = await fetch(uri);
    const blob = await response.blob();

    // 2. Create a storage reference
    const storageRef = ref(FIREBASE_STORAGE, `scans/${userId}/${Date.now()}-${imageName}`);

    // 3. Upload the blob
    const snapshot = await uploadBytes(storageRef, blob);
    console.log('Upload successful! Snapshot:', snapshot);

    // 4. Get the download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    console.log("File available at", downloadURL);

    return downloadURL;
  } catch (error: any) {
    console.error("--------------------------------");
    console.error("Upload Error Code:", error.code);
    console.error("Upload Error Message:", error.message);
    console.error("Full Error Object:", error);
    console.error("--------------------------------");
    // This re-throws the error so the UI can catch it.
    throw error;
  }
};