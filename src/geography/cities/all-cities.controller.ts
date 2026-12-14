import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ApiProblemResponses } from '@/common/http/api-problem-responses.decorator';
import { CitiesService } from '@/geography/cities/cities.service';
import { CityDto } from '@/geography/cities/dto/city.dto';

/**
 * `/api/v1/cities` — every city in one response, for a client that fetches the list
 * once and searches it locally. Separate from `CitiesController` because that one's
 * mount path carries the region and province params this route has no use for.
 */
@ApiTags('Cities')
@Controller('cities')
export class AllCitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Get()
  @ApiOperation({
    summary: 'List every city and municipality',
    description:
      'The whole country in one unpaginated response, ordered by name and then by province name, each carrying its classification and its province. By far the largest payload in the API: about 400 KB of JSON, roughly 27 KB where a proxy or CDN compresses it. Fetch it once and search it client-side.',
  })
  @ApiOkResponse({ type: [CityDto] })
  // No 404: an empty database answers `[]`, not a miss.
  @ApiProblemResponses()
  findAll(): Promise<CityDto[]> {
    return this.citiesService.findAll();
  }
}
