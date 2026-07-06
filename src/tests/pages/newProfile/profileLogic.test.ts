import { describe, expect, it } from 'vitest'
import { ACCOUNT_TARGET_SECTIONS } from '@/app/pages/NewProfilePage/lib/profileSections'
import {
  getBrandGroupForBrand,
  getComplianceActions,
  validateUsername,
  type ComplianceProgress,
} from '@/app/pages/NewProfilePage/lib/profileLogic'

describe('profileLogic', () => {
  describe('ACCOUNT_TARGET_SECTIONS', () => {
    it('owns the profile account-section target values', () => {
      expect(ACCOUNT_TARGET_SECTIONS).toEqual([
        'verification-status',
        'personal-information',
        'payment-method-verification',
        'document-upload',
        'blocked-users',
      ])
    })
  })

  describe('getBrandGroupForBrand', () => {
    it('resolves playfame to bspin group', () => {
      expect(getBrandGroupForBrand('playfame')).toBe('bspin')
    })
  })

  describe('validateUsername', () => {
    it('rejects empty candidate', () => {
      const result = validateUsername({
        candidate: '   ',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBe('Nickname is required.')
    })

    it('rejects invalid characters like exclamation mark', () => {
      const result = validateUsername({
        candidate: 'bad name!',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBe('Use only letters, numbers, underscores, hyphens, and single spaces.')
    })

    it('rejects nickname starting with underscore', () => {
      const result = validateUsername({
        candidate: '_LuckySpins',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBe('Use only letters, numbers, underscores, hyphens, and single spaces.')
    })

    it('rejects nickname ending with hyphen', () => {
      const result = validateUsername({
        candidate: 'LuckySpins-',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBe('Use only letters, numbers, underscores, hyphens, and single spaces.')
    })

    it('rejects consecutive spaces', () => {
      const result = validateUsername({
        candidate: 'Lucky  Spins',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBe('Nickname must not contain consecutive spaces.')
    })

    it('allows German umlauts', () => {
      const result = validateUsername({
        candidate: 'Glücksspieler',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBeNull()
    })

    it('allows Spanish ñ', () => {
      const result = validateUsername({
        candidate: 'Señor99',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBeNull()
    })

    it('allows hyphens and single spaces in the middle', () => {
      const result = validateUsername({
        candidate: 'Lucky-Spin 42',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBeNull()
    })

    it('rejects nickname containing a bad word (wildcard match)', () => {
      const result = validateUsername({
        candidate: 'Shitface99',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBe('Nickname contains a prohibited word.')
    })

    it('rejects nickname that is a bad word with boundary match', () => {
      const result = validateUsername({
        candidate: 'dickhead123',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBe('Nickname contains a prohibited word.')
    })

    it('rejects nickname containing a hate figure name', () => {
      const result = validateUsername({
        candidate: 'CoolHitler42',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBe('Nickname contains a prohibited word.')
    })

    it('rejects nickname containing a brand name', () => {
      const result = validateUsername({
        candidate: 'PlayFameKing',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBe('Nickname contains a reserved word.')
    })

    it('rejects nickname containing authority term', () => {
      const result = validateUsername({
        candidate: 'Admin Master',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
      })

      expect(result).toBe('Nickname contains a reserved word.')
    })

    it('rejects duplicates inside same brand group', () => {
      const result = validateUsername({
        candidate: 'JackpotQueen',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
        usernamesByGroup: {
          bspin: ['LuckySpins', 'JackpotQueen'],
          ace: ['JackpotQueen'],
        },
      })

      expect(result).toBe('This nickname is already taken in your brand group.')
    })

    it('allows same username as current owner value', () => {
      const result = validateUsername({
        candidate: 'luckyspins',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
        usernamesByGroup: {
          bspin: ['LuckySpins', 'JackpotQueen'],
        },
      })

      expect(result).toBeNull()
    })

    it('allows duplicate if duplicate exists only in another brand group', () => {
      const result = validateUsername({
        candidate: 'AceQueen',
        currentUsername: 'LuckySpins',
        currentBrand: 'playfame',
        usernamesByGroup: {
          bspin: ['LuckySpins'],
          ace: ['AceQueen'],
        },
      })

      expect(result).toBeNull()
    })
  })

  describe('getComplianceActions', () => {
    it('returns actions sorted by required priority', () => {
      const progress: ComplianceProgress = {
        idVerification: 'required',
        addressVerification: 'required',
        paymentMethodVerification: 'required',
        documentUpload: 'required',
      }

      const actions = getComplianceActions(progress)
      expect(actions.map((action) => action.id)).toEqual([
        'id-verification',
        'address-verification',
        'payment-method-verification',
        'document-upload',
      ])
    })

    it('returns empty array when all compliance items are complete', () => {
      const progress: ComplianceProgress = {
        idVerification: 'verified',
        addressVerification: 'verified',
        paymentMethodVerification: 'verified',
        documentUpload: 'uploaded',
      }

      expect(getComplianceActions(progress)).toEqual([])
    })
  })
})
