import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

import { auth } from '../config/firebase';
import '../config/googleSignIn';

export async function registerUser(email: string, password: string) {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  return userCredential.user;
}

export async function loginUser(email: string, password: string) {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  return userCredential.user;
}

export async function googleLogin() {
  await GoogleSignin.hasPlayServices();

  const response = await GoogleSignin.signIn();

    if (!isSuccessResponse(response)) {
        return null;
    }

    const idToken = response.data.idToken;

    if (!idToken) {
        throw new Error('O Google não retornou um ID token.');
    }
    const credential = GoogleAuthProvider.credential(idToken);

    const userCredential = await signInWithCredential(
        auth,
        credential
    );

    return userCredential.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export async function deleteUserAccount() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Nenhum usuário autenticado.');
  }

  try {
    await deleteUser(user);
    return;
  } catch (error: any) {
    if (error?.code !== 'auth/requires-recent-login') {
      throw error;
    }
  }

  const usesGoogle = user.providerData.some(
    (provider) => provider.providerId === 'google.com'
  );

  if (!usesGoogle) {
    throw new Error('É necessário confirmar a senha para excluir a conta.');
  }

  await GoogleSignin.hasPlayServices();

  const response = await GoogleSignin.signIn();

  if (!isSuccessResponse(response)) {
    throw new Error('O login com Google foi cancelado.');
  }

  const idToken = response.data.idToken;

  if (!idToken) {
    throw new Error('O Google não retornou um ID token.');
  }

  const credential = GoogleAuthProvider.credential(idToken);

  await reauthenticateWithCredential(user, credential);

  await deleteUser(user);
}