
type StadiumLocation = {
  latitude: number;
  longitude: number;
};

const knownStadiums: Record<string, StadiumLocation> = {
  'estadio major antonio couto pereira': {
    latitude: -25.42145,
    longitude: -49.25978,
  },
  'couto pereira': {
    latitude: -25.42145,
    longitude: -49.25978,
  },
};

function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export async function getStadiumLocation(
  venueId: string | null,
  stadiumName?: string | null
): Promise<StadiumLocation> {
  if (venueId) {
    const url =
      `https://www.thesportsdb.com/api/v1/json/123/lookupvenue.php?id=${venueId}`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Falha ao consultar estádio.');
      }

      const data = await response.json();
      const venue = data.venues?.[0];

      if (typeof venue?.strMap === 'string') {
        const coordinates = venue.strMap.split(',');

        if (coordinates.length === 2) {
          const latitude = Number(coordinates[0].trim());
          const longitude = Number(coordinates[1].trim());

          if (
            Number.isFinite(latitude) &&
            Number.isFinite(longitude) &&
            latitude >= -90 &&
            latitude <= 90 &&
            longitude >= -180 &&
            longitude <= 180
          ) {
            return { latitude, longitude };
          }
        }
      }
    } catch (error) {
      console.warn('Falha na consulta do estádio:', error);
    }
  }

  if (stadiumName) {
    const normalized = normalizeName(stadiumName);

    const knownName = Object.keys(knownStadiums).find(
      name => normalized.includes(name)
    );

    if (knownName) {
      return knownStadiums[knownName];
    }
  }

  throw new Error(
    'Não foi possível identificar as coordenadas deste estádio.'
  );
}
