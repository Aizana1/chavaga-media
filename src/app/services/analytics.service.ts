import { Injectable, inject } from '@angular/core';
import { doc, updateDoc, setDoc, increment, getDocs, collection } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';

export interface MonthlyStats {
  month: string;
  pages: Record<string, number>;
  podcast: Record<string, number>;
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private fb = inject(FirebaseService);

  private monthKey(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  // /about → about,  /rubrics/video → rubrics~video,  / → home
  urlKey(url: string): string {
    return url.split('?')[0].replace(/^\//, '').replace(/\//g, '~') || 'home';
  }

  // Обратное преобразование для отображения в админке
  urlDisplay(key: string): string {
    return key === 'home' ? '/' : '/' + key.replace(/~/g, '/');
  }

  trackPageView(url: string): void {
    if (url.startsWith('/admin')) return;
    this.inc('pages', this.urlKey(url));
  }

  trackPodcastPlay(episodeUrl: string): void {
    // https://…/episode1.mp3 → episode1
    const key = episodeUrl.split('/').pop()?.replace(/\.\w+$/, '') ?? 'episode';
    this.inc('podcast', key);
  }

  private inc(section: string, key: string): void {
    const ref = doc(this.fb.db, 'analytics', this.monthKey());
    updateDoc(ref, { [`${section}.${key}`]: increment(1) }).catch(() => {
      // Документ ещё не существует — создаём его
      setDoc(ref, { [section]: { [key]: 1 } }, { merge: true }).catch(() => {});
    });
  }

  async getAllStats(): Promise<MonthlyStats[]> {
    const snap = await getDocs(collection(this.fb.db, 'analytics'));
    return snap.docs
      .map(d => ({
        month: d.id,
        pages: (d.data()['pages'] ?? {}) as Record<string, number>,
        podcast: (d.data()['podcast'] ?? {}) as Record<string, number>,
      }))
      .sort((a, b) => b.month.localeCompare(a.month));
  }
}
