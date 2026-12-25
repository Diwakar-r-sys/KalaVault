import { useRef, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  Check,
  Download,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { ADMIN_EMAIL, SCHEMA_LIMITS, SkillRecord } from '../types';
import { addSkill, deleteSkill, updateSkill } from '../lib/firestoreApi';
import { compressImageToDataUrl } from '../lib/imageUtils';
import {
  getDownloadUrl,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  isDirectVideoUrl,
  isValidHttpUrl,
} from '../lib/videoUtils';

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  skills: SkillRecord[];
  onDataChanged: () => Promise<void> | void;
  onUnauthorizedRedirect: () => void;
}

export function AdminPanel({
  user,
  authReady,
  skills,
  onDataChanged,
  onUnauthorizedRedirect,
}: AdminPanelProps) {
  const [name, setName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [zipUrl, setZipUrl] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [compressingImage, setCompressingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [authError, setAuthError] = useState('');
  const [thumbFallback, setThumbFallback] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);

  const isAdmin =
    Boolean(user) &&
    user!.emailVerified &&
    user!.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  };

  const resetForm = () => {
    setName('');
    setImageUrl('');
    setVideoUrl('');
    setZipUrl('');
    setEditingId(null);
    setThumbFallback(false);
    setError('');
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const handleImagePick = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setCompressingImage(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setImageUrl(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setCompressingImage(false);
    }
  };

  const handleSignIn = async () => {
    setAuthError('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedEmail = cred.user.email?.toLowerCase() || '';
      if (!cred.user.emailVerified || signedEmail !== ADMIN_EMAIL.toLowerCase()) {
        await signOut(auth);
        onUnauthorizedRedirect();
      }
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Add "${window.location.hostname}" to Firebase Console → Authentication → Settings → Authorized domains, then try Google Sign-In again.`
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked by your browser. Please allow popups for this site and try again.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Google Sign-In was cancelled.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setError('');

    if (name.trim().length < SCHEMA_LIMITS.NAME_MIN) {
      setError('Please enter a Skill Name (at least 2 characters).');
      return;
    }
    if (!isValidHttpUrl(videoUrl)) {
      setError('Please enter a valid Video URL starting with https:// or http://.');
      return;
    }
    if (!isValidHttpUrl(zipUrl)) {
      setError('Please enter a valid Skill ZIP Download URL starting with https:// or http://.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateSkill(editingId, { name, imageUrl, videoUrl, zipUrl });
        flashNotice('Skill updated.');
      } else {
        await addSkill({ name, imageUrl, videoUrl, zipUrl }, user.uid);
        flashNotice('Skill saved to Firestore.');
      }
      resetForm();
      await onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (skill: SkillRecord) => {
    setEditingId(skill.id);
    setName(skill.name);
    setImageUrl(skill.imageUrl || '');
    setVideoUrl(skill.videoUrl);
    setZipUrl(skill.zipUrl);
    setThumbFallback(false);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (skill: SkillRecord) => {
    setDeletingId(skill.id);
    try {
      await deleteSkill(skill.id);
      if (editingId === skill.id) resetForm();
      await onDataChanged();
      flashNotice(`Deleted "${skill.name}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete skill.');
    } finally {
      setDeletingId(null);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#12B76A]" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <section className="max-w-md mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#111312]">
          Admin Sign In
        </h1>
        <p className="mt-3 text-sm text-[#525654] leading-relaxed">
          This area is restricted to the site owner.
        </p>

        {authError && (
          <div className="mt-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {authError}
          </div>
        )}

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => void handleSignIn()}
            className="px-6 py-3 rounded-full bg-[#12B76A] hover:bg-[#0E9C58] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
        </div>
      </section>
    );
  }

  const autoYtThumb = getYouTubeThumbnailUrl(
    videoUrl,
    thumbFallback ? 'hqdefault' : 'maxresdefault'
  );
  const ytEmbedPreview = getYouTubeEmbedUrl(videoUrl, false);
  const directMp4Preview = isDirectVideoUrl(videoUrl);
  const displayedThumb = imageUrl.trim() || autoYtThumb;

  return (
    <section className="max-w-3xl mx-auto px-6 py-12 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E5E3DC]">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#111312]">
            Admin Studio
          </h1>
          <p className="mt-1 text-sm text-[#6E7370] font-mono">{user!.email}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            void signOut(auth).then(() => onUnauthorizedRedirect());
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E5E3DC] bg-white text-xs font-medium text-[#525654] hover:text-[#111312] hover:border-[#111312] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>

      {/* Add Skill Form: Name + Image (Upload or URL) + Video URL + ZIP URL */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-white border border-[#E5E3DC] rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#111312]">
            {editingId ? 'Edit Skill' : 'Add Skill'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-[#6E7370] hover:text-[#111312] cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {notice && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#ECFDF3] border border-[#12B76A]/30 text-xs font-medium text-[#0E9C58]">
            <Check className="w-3.5 h-3.5" />
            {notice}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="skill-name"
            className="block text-xs font-semibold text-[#525654] mb-1.5"
          >
            Skill Name
          </label>
          <input
            id="skill-name"
            type="text"
            required
            minLength={SCHEMA_LIMITS.NAME_MIN}
            maxLength={SCHEMA_LIMITS.NAME_MAX}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., 3D Explainer Cutaway Kit"
            className="w-full px-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E5E3DC] text-sm text-[#111312] focus:bg-white focus:border-[#12B76A]"
          />
        </div>

        {/* Custom Image Option (Device Upload compressed for Spark plan OR URL) */}
        <div className="space-y-2.5">
          <label
            htmlFor="skill-image-url"
            className="block text-xs font-semibold text-[#525654]"
          >
            Cover Image (Optional — upload from device or paste URL)
          </label>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => void handleImagePick(e.target.files?.[0])}
          />
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              disabled={compressingImage}
              onClick={() => imageInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#D4D1C7] bg-white hover:border-[#111312] disabled:opacity-50 text-sm font-medium text-[#111312] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {compressingImage ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ImageIcon className="w-4 h-4" />
              )}
              {compressingImage ? 'Optimizing...' : 'Choose Image'}
            </button>
            <input
              id="skill-image-url"
              type="text"
              value={imageUrl.startsWith('data:') ? '' : imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder={
                imageUrl.startsWith('data:')
                  ? 'Custom image attached from device'
                  : 'Or paste image URL (https://...)'
              }
              className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E5E3DC] text-sm font-mono text-[#111312] focus:bg-white focus:border-[#12B76A]"
            />
          </div>

          {displayedThumb && (
            <div className="relative w-52 aspect-video rounded-xl overflow-hidden border border-[#E5E3DC] bg-[#F1F0EC]">
              <img
                src={displayedThumb}
                alt="Skill thumbnail preview"
                referrerPolicy="no-referrer"
                onError={() => {
                  if (!imageUrl) setThumbFallback(true);
                }}
                className="w-full h-full object-cover"
              />
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl('');
                    if (imageInputRef.current) imageInputRef.current.value = '';
                  }}
                  aria-label="Remove custom image"
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#111312]/80 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
          <p className="text-[11.5px] text-[#6E7370]">
            Leave empty to automatically use the YouTube video thumbnail. Uploaded images are compressed in-browser and saved in Firestore (free plan, no Cloud Storage).
          </p>
        </div>

        {/* Video Option */}
        <div className="space-y-2.5">
          <label
            htmlFor="skill-video-url"
            className="block text-xs font-semibold text-[#525654]"
          >
            Video URL (YouTube / Shorts / Unlisted or direct MP4 link)
          </label>
          <input
            id="skill-video-url"
            type="url"
            required
            maxLength={SCHEMA_LIMITS.URL_MAX}
            value={videoUrl}
            onChange={(e) => {
              setVideoUrl(e.target.value);
              setThumbFallback(false);
            }}
            placeholder="https://youtu.be/... or https://example.com/demo.mp4"
            className="w-full px-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E5E3DC] text-sm font-mono text-[#111312] focus:bg-white focus:border-[#12B76A]"
          />

          {(ytEmbedPreview || directMp4Preview) && (
            <div className="w-full max-w-sm aspect-video rounded-xl overflow-hidden border border-[#E5E3DC] bg-black">
              {ytEmbedPreview ? (
                <iframe
                  src={ytEmbedPreview}
                  title="Video preview"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <video src={videoUrl} controls playsInline className="w-full h-full object-contain" />
              )}
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="skill-zip-url"
            className="block text-xs font-semibold text-[#525654] mb-1.5"
          >
            Skill ZIP Download URL (Google Drive / GitHub direct link)
          </label>
          <input
            id="skill-zip-url"
            type="url"
            required
            maxLength={SCHEMA_LIMITS.URL_MAX}
            value={zipUrl}
            onChange={(e) => setZipUrl(e.target.value)}
            placeholder="https://drive.google.com/file/d/.../view or https://github.com/..."
            className="w-full px-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E5E3DC] text-sm font-mono text-[#111312] focus:bg-white focus:border-[#12B76A]"
          />
        </div>

        <button
          type="submit"
          disabled={saving || compressingImage}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#12B76A] hover:bg-[#0E9C58] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {editingId ? 'Save Changes' : 'Add Skill'}
        </button>
      </form>

      {/* Saved Skills List */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#111312]">
          Published Skills ({skills.length})
        </h2>

        {skills.length === 0 ? (
          <div className="bg-white border border-[#E5E3DC] rounded-2xl p-8 text-center text-sm text-[#6E7370]">
            No skills added yet. Use the form above to publish your first skill.
          </div>
        ) : (
          <ul className="bg-white border border-[#E5E3DC] rounded-2xl divide-y divide-[#F1F0EC] overflow-hidden">
            {skills.map((skill) => {
              const thumb = skill.imageUrl || getYouTubeThumbnailUrl(skill.videoUrl, 'hqdefault');
              return (
                <li
                  key={skill.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 hover:bg-[#F8F7F4]/60 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-20 aspect-video rounded-lg overflow-hidden bg-[#1C211E] shrink-0">
                      {thumb && (
                        <img
                          src={thumb}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-[#111312] truncate">
                        {skill.name}
                      </div>
                      <div className="text-xs font-mono text-[#6E7370] truncate max-w-[320px] mt-0.5">
                        {skill.videoUrl}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <a
                      href={getDownloadUrl(skill.zipUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Test download for ${skill.name}`}
                      className="p-2 rounded-lg text-[#525654] hover:text-[#12B76A] hover:bg-[#ECFDF3] transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleEdit(skill)}
                      aria-label={`Edit ${skill.name}`}
                      className="p-2 rounded-lg text-[#525654] hover:text-[#111312] hover:bg-[#F1F0EC] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === skill.id}
                      onClick={() => void handleDelete(skill)}
                      aria-label={`Delete ${skill.name}`}
                      className="p-2 rounded-lg text-[#525654] hover:text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {deletingId === skill.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
