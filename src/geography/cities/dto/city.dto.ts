import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

import { blankToNull } from '@/common/text/nullable.util';
import { SLUG_RULE_DESCRIPTION, slugify } from '@/common/text/slug.util';
import { ClassificationDto } from '@/geography/dto/classification.dto';
import { ProvinceSummaryDto } from '@/geography/dto/province-summary.dto';
import type { City, Classification, Province } from '@/generated/prisma/client';

/**
 * A city or municipality on the wire, for `GET /api/v1/cities`,
 * `GET /api/v1/regions/{region}/provinces/{province}/cities` and its `/{city}` detail.
 *
 * One class serves all three because the payloads are genuinely the same shape: the
 * legacy list eager-loaded `['classification', 'province']` onto raw `City` models
 * and `CityResource` exposed exactly those same fields, so unlike regions and provinces
 * there is no list/detail split to model here — PHG-010 froze it that way (OD-3).
 *
 * This is `CitySummaryDto` plus the `province` back-reference, and nothing else;
 * `canonical-shapes.spec.ts` fails if the two ever diverge by more than that key. The
 * province is passed in rather than read off the row: the province-scoped reads anchor
 * on the region, so every city in their list shares one instance instead of a per-row
 * join.
 */
@Exclude()
export class CityDto {
  @ApiProperty({ example: 'Bislig' })
  @Expose()
  readonly name: string;

  /** The identifier this city is addressed by (OD-15) — see `CitySummaryDto.slug`. */
  @ApiProperty({
    description: `The path identifier for this city. ${SLUG_RULE_DESCRIPTION}`,
    example: 'bislig',
  })
  @Expose()
  readonly slug: string;

  @ApiProperty({
    name: 'alt_name',
    type: String,
    nullable: true,
    description: 'Former or local-variant name; `null` when the city has none.',
    example: null,
  })
  @Expose({ name: 'alt_name' })
  readonly altName: string | null;

  @ApiProperty({
    name: 'full_name',
    description:
      'The name as officially written — a city classification appends ` City` unless the name already carries it; a municipality keeps its name unchanged.',
    example: 'Bislig City',
  })
  @Expose({ name: 'full_name' })
  readonly fullName: string;

  /** A real JSON boolean — the legacy needed a `getIsCapitalAttribute` cast for this. */
  @ApiProperty({
    name: 'is_capital',
    description: 'Whether this LGU is the de jure capital of its province.',
    example: false,
  })
  @Expose({ name: 'is_capital' })
  readonly isCapital: boolean;

  @ApiProperty({ type: () => ClassificationDto })
  @Expose()
  @Type(() => ClassificationDto)
  readonly classification: ClassificationDto;

  /**
   * The field the legacy `CityResource` got wrong (OD-5): it mapped
   * `'province' => $this->provinces`, a plural relation `City` never declared, so the
   * key came back empty. Here it is the singular province, populated from the same
   * read that found the city.
   */
  @ApiProperty({
    type: () => ProvinceSummaryDto,
    description: 'The province this city belongs to.',
  })
  @Expose()
  @Type(() => ProvinceSummaryDto)
  readonly province: ProvinceSummaryDto;

  constructor(city: City & { classification: Classification }, province: Province) {
    this.name = city.name;
    this.slug = slugify(city.name);
    this.altName = blankToNull(city.altName);
    this.fullName = city.fullName;
    this.isCapital = city.isCapital;
    this.classification = new ClassificationDto(city.classification);
    this.province = new ProvinceSummaryDto(province);
  }
}
