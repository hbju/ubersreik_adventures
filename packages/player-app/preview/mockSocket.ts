/**
 * Stand-in for src/hooks/useSocket.ts used by the UI preview (see vite.config.ts).
 * Returns the same shape, filled from the local campaign save instead of a GM.
 */
import { useState } from 'react';
import campaign from 'virtual:campaign';
import type { Character, Combatant, ChatMessage, Notebook, ShopState } from '@wfrp/shared';

/* eslint-disable @typescript-eslint/no-explicit-any */
const data: any = campaign ?? {};
const params = new URLSearchParams(window.location.search);

const characters: Character[] = data.characters ?? [];
const pcs = characters.filter((c: any) => c.userId);
const wanted = (params.get('pc') ?? '').toLowerCase();
const pc: Character | null =
    pcs.find((c) => wanted && c.name.toLowerCase().includes(wanted)) ?? pcs[0] ?? characters[0] ?? null;
const pcUserId: string | null = (pc as any)?.userId ?? null;

const toCombatant = (c: any, isPlayer: boolean, initiative: number): Combatant => ({
    id: `cmb-${c.id}`,
    sourceId: c.id,
    name: c.name,
    initiative,
    currentWounds: c.status?.wounds?.current ?? 10,
    maxWounds: c.status?.wounds?.max ?? 12,
    baseInitiative: 30,
    baseAg: 30,
    isPlayer,
    conditions: [],
});

const combatants: Combatant[] = params.has('combat')
    ? [
        ...pcs.slice(0, 4).map((c, i) => toCombatant(c, true, 52 - i * 7)),
        ...characters.filter((c: any) => !c.userId).slice(0, 3).map((c, i) => toCombatant(c, false, 47 - i * 9)),
    ].sort((a, b) => (b.initiative ?? 0) - (a.initiative ?? 0))
    : [];

const shops: ShopState[] = Object.values(data.shopInventory?.shops ?? {});

const sampleChat: ChatMessage[] = params.has('chat')
    ? [
        { id: 'm1', timestamp: Date.now() - 60000, senderId: 'gm', senderName: 'MJ', type: 'text', content: 'La pluie redouble sur les toits d’Ubersreik.', isPrivate: false },
        { id: 'm2', timestamp: Date.now() - 30000, senderId: pcUserId ?? 'me', senderName: pc?.name ?? 'Joueur', type: 'text', content: 'Je garde la main sur mon épée.', isPrivate: false },
    ] as ChatMessage[]
    : [];

const noop = () => undefined;

export const useSocket = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(!params.has('login'));
    const [opposedTestRequest, setOpposedTestRequest] = useState<any>(
        params.has('opposed')
            ? { testId: 't1', role: 'defender', skillName: 'Melee (Basic)', targetNumber: 45, modifier: 0 }
            : null,
    );
    const [conditionTestRequest, setConditionTestRequest] = useState<any>(
        params.has('condition')
            ? { testId: 'c1', conditionId: 'condition_bleeding', conditionName: 'Bleeding', testType: 'Endurance', targetNumber: 40, modifier: 0, conditionCount: 2, description: 'You are bleeding badly.' }
            : null,
    );
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>(sampleChat);
    const [isMapTransitioning, setIsMapTransitioning] = useState(false);

    return {
        isConnected: isAuthenticated,
        isAuthenticated,
        authError: null as string | null,
        username: 'preview',
        userId: pcUserId,
        playerColor: '#d4af37',
        character: params.has('nochar') ? null : pc,
        shopItems: [] as string[],
        shops,
        combatants,
        currentTurnId: combatants[1]?.id ?? null,
        currentAdvantage: { playerAdvantage: 2, enemyAdvantage: 1 },
        opposedTestRequest,
        setOpposedTestRequest,
        conditionTestRequest,
        setConditionTestRequest,
        journalEntries: (data.journal ?? []).filter(
            (j: any) => j.sharedWith?.includes('all') || (pc && j.sharedWith?.includes(pc.id)),
        ),
        mapPinStates: data.mapPinStates ?? {},
        mapPing: null as { x: number; y: number; color?: string } | null,
        factions: data.factions ?? [],
        locationTerritories: data.locationTerritories ?? {},
        quests: (data.quests ?? []).filter((q: any) => !q.characterId || q.characterId === pc?.id || q.characterId === 'all'),
        tokens: data.tokens ?? [],
        userPins: data.userPins ?? [],
        chatMessages,
        setChatMessages,
        activeMapId: data.activeMapId ?? 'ubersreik_city',
        isMapTransitioning,
        setIsMapTransitioning,
        calendarDate: data.calendar?.currentDate ?? null,
        calendarEvents: (data.calendar?.events ?? []).filter((e: any) => !e.isHidden),
        calendarWeather: undefined as string | undefined,
        notebook: ((pcUserId && data.playerNotebooks?.[pcUserId]) || { pages: [] }) as Notebook,
        connect: () => setIsAuthenticated(true),
        disconnect: () => setIsAuthenticated(false),
        sendMessage: noop as (message: unknown) => void,
    };
};
