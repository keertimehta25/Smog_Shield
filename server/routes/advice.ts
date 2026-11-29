/** Shared by the plan and chat routes: the offline advisor that answers when the main one fails. */

import { RuleBasedService } from '../ai/ruleBasedService';

/** Used whenever the configured advisor throws, so a visitor always gets guidance. */
export const FALLBACK = new RuleBasedService();
