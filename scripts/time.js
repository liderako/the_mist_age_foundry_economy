import { CITY_TYPE, MODULE_ID } from "./constants.js";

// The economy counts its own days, apart from the world time and any calendar: each city keeps the day it has reached.
// The day number is a world day, so the calendar can show it as its date.

/** The economy's day: the furthest any city has reached. */
export function economyDay() {
	return Math.max(0, ...game.actors.filter(actor => actor.type === CITY_TYPE).map(city => city.system.day ?? 0));
}

/** Length of a day in seconds, from the calendar module, else the core calendar. */
function secondsPerDay() {
	const time = globalThis.SimpleCalendar?.api?.getTimeConfiguration?.();
	if (time?.hoursInDay) {
		return time.hoursInDay * time.minutesInHour * time.secondsInMinute;
	}
	const days = game.time.calendar?.days;
	if (days?.hoursPerDay) {
		return days.hoursPerDay * days.minutesPerHour * days.secondsPerMinute;
	}
	return 86400;
}

/** The economy day of an actor: a city's own, or the economy's for a region, country or organization. */
export function actorDay(actor) {
	return actor?.type === CITY_TYPE ? actor.system.day ?? economyDay() : economyDay();
}

/** Days left of an effect that lasts a number of economy days, or null for one without an end. */
export function daysLeft(effect, actor) {
	const until = effect.getFlag?.(MODULE_ID, "until") ?? effect.flags?.[MODULE_ID]?.until;
	return Number.isFinite(until) ? Math.max(0, until - actorDay(actor)) : null;
}

/** Today in the economy, as the sheets and reports show it: the calendar's date of the economy day, else "Day N". */
export function currentDate() {
	const day = economyDay();
	try {
		const date = globalThis.SimpleCalendar?.api?.formatTimestamp?.(day * secondsPerDay())?.date;
		if (date) {
			return date;
		}
	} catch (error) {
		console.warn(`${MODULE_ID} | Calendar date`, error);
	}
	return game.i18n.format("MIST_ECO.Day", { day });
}
