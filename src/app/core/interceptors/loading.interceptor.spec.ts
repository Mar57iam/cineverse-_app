import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LoadingService } from '../services/loading.service';
import { loadingInterceptor } from './loading.interceptor';

describe('loadingInterceptor', () => {
  let http: HttpClient;
  let httpTestingController: HttpTestingController;
  let loadingService: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([loadingInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
    loadingService = TestBed.inject(LoadingService);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('tracks active requests including concurrent and failed responses', () => {
    expect(loadingService.isLoading()).toBe(false);

    http.get('/api/one').subscribe();
    http.get('/api/two').subscribe({ error: () => undefined });

    expect(loadingService.isLoading()).toBe(true);

    const reqOne = httpTestingController.expectOne('/api/one');
    const reqTwo = httpTestingController.expectOne('/api/two');

    reqOne.flush({});
    expect(loadingService.isLoading()).toBe(true);

    reqTwo.flush('Server error', { status: 500, statusText: 'Error' });
    expect(loadingService.isLoading()).toBe(false);
  });
});
