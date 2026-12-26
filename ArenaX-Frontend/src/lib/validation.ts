import { z } from 'zod';

const studentId = z
  .string()
  .trim()
  .regex(/^\d{2}-\d{5}-\d$/, 'Student ID must look like 23-51870-2')
  .or(z.literal(''));

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Full name is required').max(100, 'At most 100 characters'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email').max(150, 'At most 150 characters'),
  password: z.string().min(6, 'At least 6 characters').max(64, 'At most 64 characters'),
  studentId,
  inGameName: z.string().trim().max(50, 'At most 50 characters'),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Full name is required').max(100, 'At most 100 characters'),
  studentId,
  inGameName: z.string().trim().max(50, 'At most 50 characters'),
});

export const teamSchema = z.object({
  name: z.string().trim().min(2, 'At least 2 characters').max(60, 'At most 60 characters'),
  tag: z
    .string()
    .trim()
    .min(2, 'At least 2 characters')
    .max(10, 'At most 10 characters')
    .regex(/^[A-Za-z0-9]+$/, 'Only letters and numbers'),
});

export const memberSchema = z.object({
  userId: z.coerce.number({ invalid_type_error: 'Enter a number' }).int('Enter a whole number').min(1, 'Player ID must be 1 or more'),
  inGameRole: z.string().trim().max(30, 'At most 30 characters'),
});

export const tournamentSchema = z
  .object({
    title: z.string().trim().min(3, 'At least 3 characters').max(120, 'At most 120 characters'),
    gameId: z.coerce.number().int().min(1, 'Choose a game'),
    format: z.enum(['SINGLE_ELIMINATION', 'ROUND_ROBIN']),
    maxTeams: z.coerce.number().int('Whole number only').min(2, 'At least 2 teams').max(64, 'At most 64 teams'),
    prizePool: z.union([z.literal(''), z.coerce.number().int('Whole number only').min(0, 'Cannot be negative')]),
    registrationDeadline: z.string().min(1, 'Registration deadline is required'),
    startDate: z.string(),
    description: z.string().trim().max(1000, 'At most 1000 characters'),
  })
  .superRefine((value, ctx) => {
    const deadline = new Date(value.registrationDeadline);
    if (value.registrationDeadline && deadline.getTime() <= Date.now()) {
      ctx.addIssue({ code: 'custom', path: ['registrationDeadline'], message: 'Must be in the future' });
    }
    if (value.startDate && new Date(value.startDate).getTime() < deadline.getTime()) {
      ctx.addIssue({ code: 'custom', path: ['startDate'], message: 'Must be after the registration deadline' });
    }
  });

export const gameSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60, 'At most 60 characters'),
  genre: z.string().trim().max(40, 'At most 40 characters'),
  teamSize: z.coerce.number().int().min(1, 'At least 1').max(10, 'At most 10'),
});

export const staffSchema = z.object({
  name: z.string().trim().min(1, 'Full name is required').max(100, 'At most 100 characters'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email').max(150, 'At most 150 characters'),
  password: z.string().min(6, 'At least 6 characters').max(64, 'At most 64 characters'),
  role: z.enum(['ORGANIZER', 'ADMIN']),
});

export const scoreSchema = z.object({
  scoreA: z.coerce.number().int().min(0, 'Cannot be negative').max(999, 'At most 999'),
  scoreB: z.coerce.number().int().min(0, 'Cannot be negative').max(999, 'At most 999'),
});

export function fieldErrors(error: z.ZodError) {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!result[key]) {
      result[key] = issue.message;
    }
  }
  return result;
}
