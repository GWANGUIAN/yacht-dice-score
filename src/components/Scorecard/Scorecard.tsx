import { useState } from 'react';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, GripVertical } from 'lucide-react';
import { DndContext, closestCenter, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragStartEvent, DragOverEvent, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import type { GameState, Player, ScoreCategory } from '../../types/game';
import { CATEGORIES, UPPER_BONUS_THRESHOLD } from '../../constants/scoring';
import { calcUpperSubtotal, calcUpperBonus, calcUpperTotal, calcLowerSubtotal, calcGrandTotal } from '../../utils/scoring';
import ScoreCell from '../ScoreCell/ScoreCell';
import styles from './Scorecard.module.css';

const DICE_ICONS: Record<string, typeof Dice1> = {
  aces: Dice1, twos: Dice2, threes: Dice3,
  fours: Dice4, fives: Dice5, sixes: Dice6,
};

interface ScorecardProps {
  state: GameState;
  currentTurn: number;
  onSetScore: (playerId: number, category: ScoreCategory, value: number) => boolean;
  onClearScore: (playerId: number, category: ScoreCategory) => void;
  onRenamePlayer: (playerId: number, name: string) => void;
  onReorderPlayers: (orderedIds: number[]) => void;
}

function PlayerName({ name, onRename }: { name: string; onRename: (name: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(name);

  const handleSubmit = () => {
    onRename(editValue);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        className={styles.nameInput}
        value={editValue}
        onChange={e => setEditValue(e.target.value)}
        onBlur={handleSubmit}
        onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
        autoFocus
        maxLength={10}
      />
    );
  }

  return (
    <span className={styles.playerName} onClick={() => { setEditValue(name); setEditing(true); }}>
      {name}
    </span>
  );
}

function SortablePlayerHeader({ player, isActive, isDraggedItem, onRename, colWidth }: {
  player: Player;
  isActive: boolean;
  isDraggedItem: boolean;
  onRename: (name: string) => void;
  colWidth: string;
}) {
  const { attributes, listeners, setNodeRef } = useSortable({ id: player.id });

  return (
    <th
      ref={setNodeRef}
      className={`${styles.playerHeader} ${isActive ? styles.activeColumn : ''} ${isDraggedItem ? styles.dragging : ''}`}
      style={{ width: colWidth }}
    >
      <div className={styles.playerHeaderContent}>
        <button className={styles.dragHandle} {...attributes} {...listeners}>
          <GripVertical size={16} />
        </button>
        <PlayerName name={player.name} onRename={onRename} />
      </div>
    </th>
  );
}

export default function Scorecard({ state, currentTurn, onSetScore, onClearScore, onRenamePlayer, onReorderPlayers }: ScorecardProps) {
  const { players, scores } = state;
  const upperCategories = CATEGORIES.filter(c => c.section === 'upper');
  const lowerCategories = CATEGORIES.filter(c => c.section === 'lower');

  const [activeId, setActiveId] = useState<number | null>(null);
  const [tempOrder, setTempOrder] = useState<number[] | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const playerIds = players.map(p => p.id);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as number);
    setTempOrder(playerIds);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setTempOrder(prev => {
        const current = prev || playerIds;
        const oldIndex = current.indexOf(active.id as number);
        const newIndex = current.indexOf(over.id as number);
        return arrayMove(current, oldIndex, newIndex);
      });
    }
  };

  const handleDragEnd = (_event: DragEndEvent) => {
    if (tempOrder) {
      onReorderPlayers(tempOrder);
    }
    setActiveId(null);
    setTempOrder(null);
  };

  const handleDragCancel = () => {
    setActiveId(null);
    setTempOrder(null);
  };

  const displayOrder = tempOrder || playerIds;
  const displayPlayers = displayOrder.map(id => players.find(p => p.id === id)!);
  const activePlayer = activeId !== null ? players.find(p => p.id === activeId) : null;
  const playerColWidth = `${100 / displayPlayers.length}%`;

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.categoryHeader}>카테고리</th>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
              onDragCancel={handleDragCancel}
            >
              <SortableContext items={displayOrder} strategy={horizontalListSortingStrategy}>
                {displayPlayers.map(p => (
                  <SortablePlayerHeader
                    key={p.id}
                    player={p}
                    isActive={p.id === currentTurn}
                    isDraggedItem={p.id === activeId}
                    onRename={(name) => onRenamePlayer(p.id, name)}
                    colWidth={playerColWidth}
                  />
                ))}
              </SortableContext>
              <DragOverlay dropAnimation={null}>
                {activePlayer ? (
                  <div className={styles.dragOverlay}>
                    <GripVertical size={12} />
                    <span>{activePlayer.name}</span>
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          </tr>
        </thead>
        <tbody>
          {/* Upper Section Header */}
          <tr className={styles.sectionRow}>
            <td colSpan={displayPlayers.length + 1} className={styles.sectionUpper}>
              상단
            </td>
          </tr>

          {/* Upper Categories */}
          {upperCategories.map(cat => (
            <tr key={cat.id}>
              <td className={`${styles.categoryCell} ${styles.upperCategoryCell}`}>
                <div className={styles.catContent}>
                  {DICE_ICONS[cat.id] && (() => { const Icon = DICE_ICONS[cat.id]; return <Icon className={styles.catDice} size={16} />; })()}
                  <span className={styles.catLabel}>{cat.label}</span>
                </div>
              </td>
              {displayPlayers.map(p => (
                <ScoreCell
                  key={p.id}
                  category={cat.id}
                  value={scores[p.id][cat.id]}
                  section="upper"
                  isActive={p.id === currentTurn}
                  onSetScore={(val) => onSetScore(p.id, cat.id, val)}
                  onClearScore={() => onClearScore(p.id, cat.id)}
                />
              ))}
            </tr>
          ))}

          {/* Upper Subtotal */}
          <tr className={styles.subtotalRow}>
            <td className={styles.subtotalLabel}>상단 소계</td>
            {displayPlayers.map(p => {
              const sub = calcUpperSubtotal(scores[p.id]);
              return (
                <td key={p.id} className={`${styles.subtotalValue} ${p.id === currentTurn ? styles.activeColumn : ''}`}>
                  <span>{sub}</span>
                  <span className={styles.bonusProgress}>/{UPPER_BONUS_THRESHOLD}</span>
                </td>
              );
            })}
          </tr>

          {/* Bonus */}
          <tr className={styles.bonusRow}>
            <td className={styles.bonusLabel}>보너스 (+35)</td>
            {displayPlayers.map(p => {
              const bonus = calcUpperBonus(scores[p.id]);
              return (
                <td key={p.id} className={`${styles.bonusValue} ${bonus > 0 ? styles.bonusEarned : ''} ${p.id === currentTurn ? styles.activeColumn : ''}`}>
                  {bonus > 0 ? '+35' : '0'}
                </td>
              );
            })}
          </tr>

          {/* Upper Total */}
          <tr className={styles.totalRow}>
            <td className={styles.totalLabel}>상단 합계</td>
            {displayPlayers.map(p => (
              <td key={p.id} className={`${styles.totalValue} ${p.id === currentTurn ? styles.activeColumn : ''}`}>
                {calcUpperTotal(scores[p.id])}
              </td>
            ))}
          </tr>

          {/* Lower Section Header */}
          <tr className={styles.sectionRow}>
            <td colSpan={displayPlayers.length + 1} className={styles.sectionLower}>
              하단
            </td>
          </tr>

          {/* Lower Categories */}
          {lowerCategories.map(cat => (
            <tr key={cat.id}>
              <td className={`${styles.categoryCell} ${styles.lowerCategoryCell}`}>
                <div className={styles.catContent}>
                  <span className={styles.catLabel}>{cat.label}</span>
                  {cat.id === 'yacht' && <span className={styles.catBadge}>50</span>}
                </div>
              </td>
              {displayPlayers.map(p => (
                <ScoreCell
                  key={p.id}
                  category={cat.id}
                  value={scores[p.id][cat.id]}
                  section="lower"
                  isActive={p.id === currentTurn}
                  onSetScore={(val) => onSetScore(p.id, cat.id, val)}
                  onClearScore={() => onClearScore(p.id, cat.id)}
                />
              ))}
            </tr>
          ))}

          {/* Lower Subtotal */}
          <tr className={styles.subtotalRow}>
            <td className={styles.subtotalLabel}>하단 소계</td>
            {displayPlayers.map(p => (
              <td key={p.id} className={`${styles.subtotalValue} ${p.id === currentTurn ? styles.activeColumn : ''}`}>
                {calcLowerSubtotal(scores[p.id])}
              </td>
            ))}
          </tr>

          {/* Grand Total */}
          <tr className={styles.grandTotalRow}>
            <td className={styles.grandTotalLabel}>총점</td>
            {displayPlayers.map(p => (
              <td key={p.id} className={`${styles.grandTotalValue} ${p.id === currentTurn ? styles.activeGrandTotal : ''}`}>
                {calcGrandTotal(scores[p.id])}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
