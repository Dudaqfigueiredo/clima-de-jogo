import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

export interface PredictionData {
    matchId: string;
    homeScore: number;
    awayScore: number;
}

export async function savePrediction(prediction: PredictionData) {
    const user = auth.currentUser;

    if (!user) {
        throw new Error('Usuário não autenticado.');
    }

    const { matchId, homeScore, awayScore } = prediction;

    if (
        !matchId ||
        !Number.isInteger(homeScore) ||
        !Number.isInteger(awayScore) ||
        homeScore < 0 ||
        awayScore < 0 ||
        homeScore > 20 ||
        awayScore > 20
    ) {
        throw new Error('Palpite inválido.');
    }

    const predictionRef = doc(
        db,
        'matches',
        matchId,
        'predictions',
        user.uid
    );

    await setDoc(
        predictionRef,
        {
            homeScore,
            awayScore,
            updatedAt: serverTimestamp(),
        },
        { merge: true }
    );
}

export async function getPrediction(
    matchId: string
): Promise<PredictionData | null> {
    const user = auth.currentUser;

    if (!user) {
        throw new Error('Usuário não autenticado.');
    }

    if (!matchId) {
        throw new Error('Partida inválida.');
    }

    const predictionRef = doc(
        db,
        'matches',
        matchId,
        'predictions',
        user.uid
    );

    const snapshot = await getDoc(predictionRef);

    if (!snapshot.exists()) {
        return null;
    }

    const data = snapshot.data();

    return {
        matchId,
        homeScore: data.homeScore,
        awayScore: data.awayScore,
    };
}