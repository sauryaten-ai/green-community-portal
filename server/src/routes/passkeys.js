
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse
} from '@simplewebauthn/server';

import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';

const router = Router();

const rpName = process.env.WEBAUTHN_RP_NAME;
const rpID = process.env.WEBAUTHN_RP_ID;
const origin = process.env.WEBAUTHN_ORIGIN;

const makeToken = id =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = user => ({
  id: user._id,
  name: user.name,
  email: user.email,
  community: user.community,
  role: user.role
});

// ADMIN: Generate passkey registration options
router.post('/register/options', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    const options = await generateRegistrationOptions({
      rpName,
      rpID,
      userName: user.email,
      userID: Buffer.from(user._id.toString()),
      attestationType: 'none',
      excludeCredentials: user.authenticators.map(item => ({
        id: item.credentialID,
        transports: item.transports
      })),
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'required'
      }
    });

    user.webauthnChallenge = options.challenge;
    await user.save();

    res.json(options);
  } catch (error) {
    console.error('Passkey registration options:', error);
    res.status(500).json({ message: 'Unable to start passkey registration.' });
  }
});

// ADMIN: Verify and save registered passkey
router.post('/register/verify', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.webauthnChallenge) {
      return res.status(400).json({ message: 'No pending passkey registration.' });
    }

    const verification = await verifyRegistrationResponse({
      response: req.body,
      expectedChallenge: user.webauthnChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true
    });

    if (!verification.verified || !verification.registrationInfo) {
      return res.status(400).json({ message: 'Passkey verification failed.' });
    }

    const credential = verification.registrationInfo.credential;

    user.authenticators.push({
      credentialID: credential.id,
      credentialPublicKey: Buffer.from(credential.publicKey),
      counter: credential.counter,
      transports: credential.transports || []
    });

    user.webauthnChallenge = undefined;
    await user.save();

    res.json({ verified: true, message: 'Admin passkey registered successfully.' });
  } catch (error) {
    console.error('Passkey registration verification:', error);
    res.status(400).json({ message: 'Unable to verify passkey registration.' });
  }
});

// Start admin passkey login
router.post('/login/options', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();

    const user = await User.findOne({ email });

    if (!user || user.role !== 'admin' || !user.isActive) {
      return res.status(401).json({ message: 'Admin account not available.' });
    }

    if (!user.authenticators.length) {
      return res.status(400).json({
        message: 'No passkey registered. Sign in with your password first.'
      });
    }

    const options = await generateAuthenticationOptions({
      rpID,
      allowCredentials: user.authenticators.map(item => ({
        id: item.credentialID,
        transports: item.transports
      })),
      userVerification: 'required'
    });

    user.webauthnChallenge = options.challenge;
    await user.save();

    res.json(options);
  } catch (error) {
    console.error('Passkey login options:', error);
    res.status(500).json({ message: 'Unable to start passkey login.' });
  }
});

// Verify admin passkey login
router.post('/login/verify', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();

    const user = await User.findOne({ email });

    if (!user || user.role !== 'admin' || !user.isActive || !user.webauthnChallenge) {
      return res.status(401).json({ message: 'Passkey login failed.' });
    }

    const credential = user.authenticators.find(
      item => item.credentialID === req.body.id
    );

    if (!credential) {
      return res.status(401).json({ message: 'Passkey not recognized.' });
    }

    const verification = await verifyAuthenticationResponse({
      response: req.body,
      expectedChallenge: user.webauthnChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: {
        id: credential.credentialID,
        publicKey: credential.credentialPublicKey,
        counter: credential.counter,
        transports: credential.transports
      },
      requireUserVerification: true
    });

    if (!verification.verified) {
      return res.status(401).json({ message: 'Passkey verification failed.' });
    }

    credential.counter = verification.authenticationInfo.newCounter;
    user.webauthnChallenge = undefined;
    await user.save();

    res.json({
      token: makeToken(user._id),
      user: publicUser(user)
    });
  } catch (error) {
    console.error('Passkey login verification:', error);
    res.status(401).json({ message: 'Unable to verify admin passkey.' });
  }
});

export default router;
