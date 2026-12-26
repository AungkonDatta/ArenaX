import { ArrowRight, CalendarClock, Trophy, UserPlus, Zap } from 'lucide-react';
import { api } from '@/lib/api';
import { countTournaments, getMatches, getStandings, safe } from '@/lib/data';
import { formatDateTime, roundName } from '@/lib/format';
import type { Match, Paginated, Standings, Tournament } from '@/lib/types';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { FeaturedCard } from '@/components/home/featured-card';
import { HowItWorks } from '@/components/home/how-it-works';
import { SectionTitle } from '@/components/home/section-title';
import { Carousel, Slide } from '@/components/tournament/carousel';
import { MatchCard } from '@/components/tournament/match-card';
import { StandingsTable } from '@/components/tournament/standings-table';
import { TournamentCard } from '@/components/tournament/tournament-card';

export const dynamic = 'force-dynamic';

interface MatchWithMeta {
  match: Match;
  meta: string;
}

function matchMeta(tournament: Tournament, match: Match, totalRounds: number) {
  const round = tournament.format === 'SINGLE_ELIMINATION' ? roundName(match.round, totalRounds) : `Round ${match.round}`;
  const when = match.status === 'SCHEDULED' ? ` · ${formatDateTime(match.scheduledAt)}` : '';
  return `${tournament.title} · ${round}${when}`;
}

export default async function HomePage() {
  const [total, openCount, liveCount, latest, live, completed] = await Promise.all([
    countTournaments(),
    countTournaments({ status: 'OPEN' }),
    countTournaments({ status: 'ONGOING' }),
    api<Paginated<Tournament>>('/tournaments', { query: { limit: 12 }, auth: false }),
    api<Paginated<Tournament>>('/tournaments', { query: { status: 'ONGOING', limit: 3 }, auth: false }),
    api<Paginated<Tournament>>('/tournaments', { query: { status: 'COMPLETED', limit: 3 }, auth: false }),
  ]);

  const trending = latest.items.filter((tournament) => tournament.status !== 'DRAFT').slice(0, 8);
  const active = [...live.items, ...completed.items];
  const matchLists = await Promise.all(active.map((tournament) => safe(getMatches(tournament.id), [] as Match[])));

  const scheduled: (MatchWithMeta & { time: number })[] = [];
  const results: (MatchWithMeta & { order: number })[] = [];
  active.forEach((tournament, index) => {
    const list = matchLists[index];
    const totalRounds = Math.max(0, ...list.map((match) => match.round));
    for (const match of list) {
      if (match.status === 'SCHEDULED' && match.teamA && match.teamB) {
        scheduled.push({ match, meta: matchMeta(tournament, match, totalRounds), time: match.scheduledAt ? new Date(match.scheduledAt).getTime() : Infinity });
      } else if (match.status === 'COMPLETED' && match.scoreA !== null) {
        results.push({ match, meta: matchMeta(tournament, match, totalRounds), order: match.round * 1000 + match.id });
      }
    }
  });
  scheduled.sort((a, b) => a.time - b.time);
  results.sort((a, b) => b.order - a.order);
  const matchCards = [...scheduled.slice(0, 2), ...results].slice(0, 3);

  const featured = live.items[0] ?? null;
  let featuredMatch: Match | null = null;
  let featuredTeams = 0;
  if (featured) {
    const list = matchLists[0];
    featuredMatch = list.filter((match) => match.status === 'COMPLETED' && match.scoreA !== null).sort((a, b) => b.round - a.round || b.id - a.id)[0] ?? null;
    const standings = await safe(getStandings(featured.id), null as Standings | null);
    featuredTeams = standings?.table.length ?? 0;
  }

  const tableSource = completed.items[0] ?? live.items.find((tournament) => tournament.format === 'ROUND_ROBIN') ?? null;
  const topTable = tableSource ? await safe(getStandings(tableSource.id), null as Standings | null) : null;

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_45%_at_75%_12%,rgba(124,92,255,0.32),transparent_70%),radial-gradient(40%_40%_at_12%_45%,rgba(34,211,238,0.14),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-page items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1fr_540px] lg:px-0 lg:pt-16 [&>*]:min-w-0">
          <div>
            <span className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white">
              <Zap className="h-4 w-4" /> AIUB e-sports season 2026
            </span>
            <h1 className="mt-6 text-[44px] font-black leading-[1.05] tracking-tight sm:text-[68px]">
              Compete. Climb.
              <span className="text-gradient block">Conquer the arena.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-text2">
              Run university tournaments end to end: build your team, grab a slot, follow the live bracket and climb the standings.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/tournaments" size="lg" icon={<Trophy className="h-5 w-5" />}>
                Browse tournaments
              </ButtonLink>
              <ButtonLink href="/register" size="lg" variant="secondary" icon={<UserPlus className="h-5 w-5" />}>
                Create a team
              </ButtonLink>
            </div>
            <div className="mt-12 flex gap-12">
              {[
                { value: total, label: 'Tournaments' },
                { value: openCount, label: 'Open for registration' },
                { value: liveCount, label: 'Live now' },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[34px] font-extrabold leading-none">{item.value}</p>
                  <p className="mt-2 text-sm font-medium text-muted">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
          {featured ? (
            <FeaturedCard tournament={featured} match={featuredMatch} teamCount={featuredTeams} />
          ) : (
            <EmptyState icon={<Trophy className="h-8 w-8" />} title="No live tournament right now" description="When an organizer generates a bracket, the tournament shows up here." />
          )}
        </div>
      </section>

      <section className="mx-auto max-w-page px-4 py-10 sm:px-6 lg:px-0">
        <SectionTitle eyebrow="Hot right now" title="Trending tournaments" subtitle="Swipe or drag the cards to see more" />
        {trending.length > 0 ? (
          <Carousel count={trending.length}>
            {trending.map((tournament) => (
              <Slide key={tournament.id}>
                <TournamentCard tournament={tournament} className="h-full" />
              </Slide>
            ))}
          </Carousel>
        ) : (
          <EmptyState icon={<Trophy className="h-8 w-8" />} title="No tournaments yet" description="Organizers have not opened any tournament yet. Check back soon." />
        )}
      </section>

      <section className="mx-auto max-w-page px-4 py-10 sm:px-6 lg:px-0">
        <SectionTitle
          eyebrow="Match center"
          title="Upcoming matches and results"
          subtitle="Results update the bracket and standings instantly"
          action={
            <ButtonLink href="/matches" variant="ghost" size="sm" className="h-11 px-4" icon={<ArrowRight className="h-4 w-4" />}>
              All matches
            </ButtonLink>
          }
        />
        {matchCards.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {matchCards.map((item) => (
              <MatchCard key={item.match.id} match={item.match} meta={item.meta} />
            ))}
          </div>
        ) : (
          <EmptyState icon={<CalendarClock className="h-8 w-8" />} title="No matches yet" description="Matches appear here once a bracket is generated." />
        )}
      </section>

      <section className="mx-auto grid max-w-page gap-12 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-0">
        <div>
          <SectionTitle title="Top teams" subtitle={topTable ? `${topTable.tournament.title} · ${topTable.tournament.status === 'COMPLETED' ? 'final standings' : 'current standings'}` : 'Standings appear after the first results'} />
          {topTable && topTable.table.length > 0 ? (
            <StandingsTable rows={topTable.table.slice(0, 4)} compact />
          ) : (
            <EmptyState icon={<Trophy className="h-8 w-8" />} title="No standings yet" />
          )}
        </div>
        <div>
          <SectionTitle title="How ArenaX works" subtitle="From sign up to the final in four steps" />
          <HowItWorks />
        </div>
      </section>

      <section className="mx-auto max-w-page px-4 pt-10 sm:px-6 lg:px-0">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#3B2A99] to-[#0E5E73] px-8 py-12 sm:px-14">
          <span className="pointer-events-none absolute -bottom-6 right-10 hidden text-[130px] font-black text-white/10 md:block">ARENA</span>
          <h2 className="text-[32px] font-black tracking-tight sm:text-[40px]">Ready to enter the arena?</h2>
          <p className="mt-3 text-base text-text2 sm:text-lg">Create your free player account and register your team in minutes.</p>
          <ButtonLink href="/register" variant="cyan" size="lg" className="mt-7" icon={<Zap className="h-5 w-5" />}>
            Create free account
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
