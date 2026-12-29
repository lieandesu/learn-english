import { advanced } from './advanced'
import { developing } from './developing'
import { foundation } from './foundation'
import { intermediate } from './intermediate'

// This is the order of the learning path: each lesson leans on the ones before it.
// Question ids come from their position, so add new questions at the end of a lesson's list.
export const grammarLessons = [...foundation, ...developing, ...intermediate, ...advanced]
