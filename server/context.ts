/** Builds everything an advisor needs for one request: live air, forecast, impacts, totals and risk. */

import { riskFor } from '../shared/aqi';
import { summarizeForecast } from '../shared/forecast';
import { computeImpacts, totalImpacts } from '../shared/impact';
import type { Profile } from '../shared/schemas';
import type { AdviceContext } from './ai/aiService';
import type { AirQualityProvider } from './data/airQuality';

/** Reads the air for the profile's place and runs the impact engine: everything an advisor needs. */
export async function buildContext(profile: Profile, air: AirQualityProvider): Promise<AdviceContext> {
  const reading = await air.get({ city: profile.city, latitude: profile.latitude, longitude: profile.longitude }, profile.aqiOverride);
  const forecast = summarizeForecast(reading.forecast ?? []);
  const impacts = computeImpacts(profile, reading, forecast);
  return { profile, air: reading, forecast, impacts, totals: totalImpacts(impacts), risk: riskFor(reading.usAqi, profile) };
}
