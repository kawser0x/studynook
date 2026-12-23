// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import BookRoomModal from '../src/components/BookRoomModal.jsx';

const ui = vi.hoisted(() => ({
  push:vi.fn(), refresh:vi.fn(), success:vi.fn(), error:vi.fn(),
}));
vi.mock('next/navigation', () => ({useRouter:()=>ui}));
vi.mock('react-toastify', () => ({toast:ui}));
vi.mock('@/lib/auth-client', () => ({
  authClient:{useSession:()=>({data:{user:{id:'s1',email:'s@example.org'}}})},
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function openBooking(status) {
  vi.stubEnv('NEXT_PUBLIC_BACKEND_URL','https://rooms.example.org');
  const api = vi.fn(async () => Response.json(status === 201 ? {} : {message:'Already reserved'}, {status}));
  vi.stubGlobal('fetch',api);
  const {container} = render(<BookRoomModal room={{_id:'r1',name:'Lab',hourlyRate:12.5}}/>);
  const dialog = container.querySelector('dialog');
  dialog.showModal = () => dialog.setAttribute('open','');
  dialog.close = () => dialog.removeAttribute('open');
  fireEvent.click(screen.getByText('Book Now'));
  const [start,end] = screen.getAllByRole('combobox');
  fireEvent.change(start,{target:{value:'14:00'}});
  expect(Array.from(end.options,o=>o.value)).toEqual(['15:00','16:00','17:00','18:00','19:00','20:00']);
  fireEvent.change(end,{target:{value:'17:00'}});
  expect(screen.getByText('$37.5')).toBeTruthy();
  fireEvent.click(screen.getByText('Confirm Booking'));
  return {api,dialog,end};
}

test('the displayed price and selected slot reach the API before navigation',async()=>{
  const {api,dialog}=openBooking(201);
  await waitFor(()=>expect(ui.push).toHaveBeenCalledWith('/my-bookings'));
  expect(api).toHaveBeenCalledTimes(1);
  const [url,options]=api.mock.calls[0];
  expect(url).toBe('https://rooms.example.org/bookings');
  expect(options.method).toBe('POST');
  expect(options.headers['user-email']).toBe('s@example.org');
  expect(JSON.parse(options.body)).toMatchObject({
    roomId:'r1', userId:'s1', startTime:'14:00', endTime:'17:00', totalCost:37.5,
  });
  expect(dialog.open).toBe(false);
});

test('a booking conflict keeps the selected time available for editing',async()=>{
  const {dialog,end}=openBooking(409);
  await waitFor(()=>expect(ui.error).toHaveBeenCalledWith('Already reserved'));
  expect(dialog.open).toBe(true);
  expect(end.value).toBe('17:00');
  expect(ui.push).not.toHaveBeenCalled();
  expect(ui.success).not.toHaveBeenCalled();
});
