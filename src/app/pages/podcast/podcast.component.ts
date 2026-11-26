import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { LanguageService } from '../../services/language.service';
import { AnalyticsService } from '../../services/analytics.service';

interface Episode {
  number: number;
  title: { rus: string; tuv: string };
  url: string;
}

@Component({
  selector: 'app-podcast',
  standalone: true,
  imports: [NgFor, NgIf],
  templateUrl: './podcast.component.html',
  styleUrl: './podcast.component.scss',
})
export class PodcastComponent {
  lang = inject(LanguageService);
  private analytics = inject(AnalyticsService);

  readonly episodes: Episode[] = [
    {
      number: 1,
      title: {
        rus: 'Кыстың сөзү — первый выпуск',
        tuv: 'Кыстың сөзү — 1-ги үндүрүлге',
      },
      url: 'https://media.chavaga-media.com/podcast/episode1.mp3',
    },
  ];

  openIndex: number | null = null;
  private trackedEpisodes = new Set<string>();

  toggle(i: number): void {
    this.openIndex = this.openIndex === i ? null : i;
  }

  onPlay(ep: Episode): void {
    if (this.trackedEpisodes.has(ep.url)) return;
    this.trackedEpisodes.add(ep.url);
    this.analytics.trackPodcastPlay(ep.url);
  }

  episodeTitle(ep: Episode): string {
    return this.lang.language() === 'tuv' ? ep.title.tuv : ep.title.rus;
  }
}
