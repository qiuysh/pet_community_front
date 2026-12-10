import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import {
  AdoptInfo,
  AdoptionStatus,
  PetGender,
  adoptionStatusLabel,
  petGenderLabel,
  petTypeLabel,
} from '../../types/adopt';
import { ICON_SIZE } from '../../styles/iconSize';
import { formatCount } from '../../utils/format';
import { PostImage } from '../post/postImage';
import '../post/postImage.scss';

interface AdoptCardProps {
  adopt: AdoptInfo;
}

export const AdoptCard = ({ adopt }: AdoptCardProps) => {
  const getStatusColor = (status: AdoptionStatus) => {
    const colors = {
      [AdoptionStatus.PENDING]: 'bg-secondary-soft text-secondary-dark',
      [AdoptionStatus.ADOPTED]: 'bg-primary-soft text-primary-text',
      [AdoptionStatus.CANCELLED]: 'bg-error/10 text-error-dark',
    };
    return colors[status] || 'bg-muted text-brown';
  };

  return (
    <Link
      to={`/adopts/${adopt.id}`}
      className="block bg-white rounded-md shadow-card overflow-hidden"
    >
      <div className="flex">
        {adopt.photos && adopt.photos.length > 0 && (
          <PostImage
            src={adopt.photos[0]}
            alt={adopt.petName}
            className="w-28 h-28 shrink-0"
            imgClassName="w-28 h-28 object-cover"
          />
        )}
        <div className="flex-1 p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <h3 className="page-section-title">{adopt.petName}</h3>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(adopt.status)}`}>
                {adoptionStatusLabel(adopt.status)}
              </span>
            </div>
            <span className="text-xs text-brown-muted tabular-nums">{formatCount(adopt.applicationCount)} 人申请</span>
          </div>
          <div className="flex items-center gap-2 mb-2 text-sm text-brown-muted">
            <span>{petTypeLabel(adopt.petType)}</span>
            {adopt.petAge && <span>· {adopt.petAge}</span>}
            {adopt.petGender !== PetGender.UNKNOWN && <span>· {petGenderLabel(adopt.petGender)}</span>}
          </div>
          <div className="text-sm text-brown-muted truncate">{adopt.description}</div>
          <div className="flex items-center gap-2 mt-2 text-xs text-brown-light">
            <MapPin size={ICON_SIZE.inline} aria-hidden="true" />
            <span>{adopt.location}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};