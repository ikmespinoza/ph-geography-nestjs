import { AllCitiesController } from '@/geography/cities/all-cities.controller';
import type { CitiesService } from '@/geography/cities/cities.service';

function createController(): { controller: AllCitiesController; findAll: jest.Mock } {
  const findAll = jest.fn();
  const service = { findAll } as unknown as CitiesService;

  return { controller: new AllCitiesController(service), findAll };
}

describe('AllCitiesController', () => {
  it('returns the service list unchanged, in the order it came', async () => {
    const { controller, findAll } = createController();
    const cities = [{ name: 'Bislig' }, { name: 'Tandag' }];
    findAll.mockResolvedValue(cities);

    await expect(controller.findAll()).resolves.toBe(cities);
    expect(findAll).toHaveBeenCalledTimes(1);
    expect(findAll).toHaveBeenCalledWith();
  });

  it('answers an empty database with [], not a 404', async () => {
    const { controller, findAll } = createController();
    findAll.mockResolvedValue([]);

    await expect(controller.findAll()).resolves.toEqual([]);
  });

  it('lets a service error propagate to the global filter', async () => {
    const { controller, findAll } = createController();
    const failure = new Error('connection lost');
    findAll.mockRejectedValue(failure);

    await expect(controller.findAll()).rejects.toBe(failure);
  });
});
