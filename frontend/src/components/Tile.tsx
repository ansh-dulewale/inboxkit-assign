import { memo } from 'react';
import type { Block as BlockType, CurrentUser } from '../types';
import './Tile.css';

interface Props {
  block: BlockType;
  currentUser: CurrentUser;
  isFlashing: boolean;
  onClaim: (blockId: number) => void;
  cooldownActive: boolean;
}

export const Tile = memo(function Tile({
  block,
  currentUser,
  isFlashing,
  onClaim,
  cooldownActive,
}: Props) {
  const isOwned = block.ownerId !== null;
  const isMine = block.ownerId === currentUser.id;

  const handleClick = () => {
    if (cooldownActive) return;
    onClaim(block.id);
  };

  return (
    <div
      className={[
        'tile',
        isOwned ? 'owned' : 'unclaimed',
        isMine ? 'mine' : '',
        isFlashing ? 'flash' : '',
        cooldownActive ? 'cooldown' : '',
      ].join(' ')}
      style={isOwned ? { backgroundColor: block.ownerColor! } : undefined}
      onClick={handleClick}
      title={isOwned ? `Owned by ${block.ownerName}` : 'Unclaimed — click to capture!'}
      role="button"
      aria-label={`Tile ${block.id}${isOwned ? `, owned by ${block.ownerName}` : ', unclaimed'}`}
    >
      {isMine && <div className="mine-indicator" />}
    </div>
  );
});
