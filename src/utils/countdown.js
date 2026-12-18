export function DiffGameTime(gameTime) {
    const now = new Date();
    const gameDate = new Date(gameTime);

    const diff = Math.max(
        0,
        gameDate.getTime() - now.getTime()
    );

    const msMinute = 60 * 1000;
    const msHour = 60 * msMinute;
    const msDay = 24 * msHour;

    const hours = Math.floor((diff % msDay) / msHour);
    const minutes = Math.floor((diff % msHour) / msMinute);
    const days = Math.floor(diff / msDay);

    const result = { days, hours, minutes };

    return result;

}