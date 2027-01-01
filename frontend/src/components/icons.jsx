import * as P from '@phosphor-icons/react';

// Icon barrel: every component imports icons from here so the whole app shares
// one consistent set — Phosphor "duotone" weight: regular strokes plus a soft
// filled layer, which reads richer and more "highlighted" than plain regular.
// Lucide call-sites keep working: `size`, `className`, `strokeWidth` (ignored —
// weight is fixed), and `fill="currentColor"/"none"` (drives weight for hearts).
const MAP = {
  AlertTriangle: P.Warning,
  AlignLeft: P.TextAlignLeft,
  ArrowRight: P.ArrowRight,
  ArrowUp: P.ArrowUp,
  ArrowUpDown: P.ArrowsDownUp,
  BadgeCheck: P.SealCheck,
  Bath: P.Shower,
  BedDouble: P.Bed,
  Buildings: P.Buildings,
  Bell: P.Bell,
  CalendarCheck: P.CalendarCheck,
  CalendarX: P.CalendarX,
  Certificate: P.Certificate,
  Check: P.Check,
  CheckCircle2: P.CheckCircle,
  ChevronDown: P.CaretDown,
  ChevronLeft: P.CaretLeft,
  ChevronRight: P.CaretRight,
  Clock: P.Clock,
  Compass: P.Compass,
  CookingPot: P.CookingPot,
  Coins: P.Coins,
  Copy: P.Copy,
  DoorOpen: P.Door,
  DotsThree: P.DotsThree,
  Droplets: P.Drop,
  ExternalLink: P.ArrowSquareOut,
  Eye: P.Eye,
  EyeOff: P.EyeSlash,
  GraduationCap: P.GraduationCap,
  HandHeart: P.HandHeart,
  Heart: P.Heart,
  HeartHandshake: P.Handshake,
  HelpCircle: P.Question,
  Home: P.House,
  ImagePlus: P.ImageSquare,
  Images: P.Images,
  Inbox: P.Tray,
  Info: P.Info,
  KeyRound: P.Key,
  Loader2: P.SpinnerGap,
  LocateFixed: P.Crosshair,
  Lock: P.Lock,
  LogOut: P.SignOut,
  Mail: P.Envelope,
  MapPin: P.MapPin,
  MapPinArea: P.MapPinArea,
  MapPinned: P.MapPinLine,
  Mars: P.GenderMale,
  Maximize: P.CornersOut,
  Menu: P.List,
  Moon: P.Moon,
  Navigation: P.NavigationArrow,
  Pencil: P.PencilSimple,
  Phone: P.Phone,
  Plus: P.Plus,
  Save: P.FloppyDisk,
  Search: P.MagnifyingGlass,
  Send: P.PaperPlaneTilt,
  ShieldCheck: P.ShieldCheck,
  Signpost: P.Signpost,
  Store: P.Storefront,
  Sun: P.Sun,
  ThumbsUp: P.ThumbsUp,
  Ticket: P.Ticket,
  Timer: P.Timer,
  Trash2: P.Trash,
  User: P.User,
  UserMinus: P.UserMinus,
  UserPlus: P.UserPlus,
  UserRound: P.User,
  Users: P.Users,
  UsersThree: P.UsersThree,
  Venus: P.GenderFemale,
  VenusAndMars: P.GenderIntersex,
  Wallet: P.Wallet,
  Wifi: P.WifiHigh,
  X: P.X,
  XCircle: P.XCircle,
  Zap: P.Lightning,
};

const wrap = (Icon, name) => {
  const Wrapped = ({ size = 24, weight, strokeWidth: _sw, fill, ...rest }) => (
    <Icon
      size={size}
      weight={weight ?? (fill === 'currentColor' ? 'fill' : 'duotone')}
      {...rest}
    />
  );
  Wrapped.displayName = name;
  return Wrapped;
};

export const {
  AlertTriangle, AlignLeft, ArrowRight, ArrowUp, ArrowUpDown, BadgeCheck, Bath, Buildings,
  BedDouble, Bell, CalendarCheck, CalendarX, Certificate, Check, CheckCircle2, ChevronDown,
  ChevronLeft, ChevronRight, Clock, Coins, Compass, CookingPot, Copy, DoorOpen, DotsThree, Droplets,
  ExternalLink, Eye, EyeOff, GraduationCap, HandHeart, Heart, HeartHandshake, HelpCircle,
  Home, ImagePlus, Images, Inbox, Info, KeyRound, Loader2, LocateFixed, Lock, LogOut, Mail,
  MapPin, MapPinArea, MapPinned, Mars, Maximize, Menu, Moon, Navigation, Pencil, Phone,
  Plus, Save, Search, Send, ShieldCheck, Signpost, Store, Sun, ThumbsUp,
  Ticket, Timer, Trash2, User, UserMinus, UserPlus, UserRound, Users, UsersThree, Venus,
  VenusAndMars, Wallet, Wifi, X, XCircle, Zap,
} = Object.fromEntries(Object.entries(MAP).map(([k, v]) => [k, wrap(v, k)]));
