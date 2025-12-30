import { addDoc, collection, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { FIREBASE_DB } from '../firebaseConfig';

// Your existing functions...

// ADD THIS NEW FUNCTION
export const createScanRecord = async (userId: string, imageUrl: string) => {
  try {
    const scansCollectionRef = collection(FIREBASE_DB, 'users', userId, 'scans');
    
    // Get user details to add patientName
    const userDocRef = doc(FIREBASE_DB, 'users', userId);
    const userDocSnap = await getDoc(userDocRef);
    const patientName = userDocSnap.exists() ? userDocSnap.data().displayName || 'Unknown Patient' : 'Unknown Patient';

    await addDoc(scansCollectionRef, {
      createdAt: serverTimestamp(),
      imageUrl: imageUrl,
      patientName: patientName,
      status: 'Pending Review', // Set a default status
      doctorNotes: 'Scan uploaded from mobile app.', // Default notes
      result: { // Default result structure
        is_malignant: false,
        confidence: 0,
        disease: 'Awaiting Analysis',
        description: 'This scan has not yet been analyzed by the AI.'
      }
    });
    console.log("Firestore scan record created successfully!");
    return true;
  } catch (error) {
    console.error("Error creating Firestore scan record: ", error);
    return false;
  }
};