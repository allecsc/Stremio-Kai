// SPDX-License-Identifier: GPL-3.0-only
using System;
using System.Runtime.InteropServices;
using System.Text;

public static class KaiMpvProbe
{
    [DllImport(@"DLL", CallingConvention = CallingConvention.Cdecl)]
    public static extern IntPtr mpv_create();

    [DllImport(@"DLL", CallingConvention = CallingConvention.Cdecl)]
    public static extern int mpv_initialize(IntPtr context);

    [DllImport(@"DLL", CallingConvention = CallingConvention.Cdecl)]
    public static extern void mpv_terminate_destroy(IntPtr context);

    [DllImport(@"DLL", CallingConvention = CallingConvention.Cdecl)]
    private static extern int mpv_set_option_string(IntPtr context, byte[] name, byte[] value);

    [DllImport(@"DLL", CallingConvention = CallingConvention.Cdecl)]
    private static extern int mpv_command_string(IntPtr context, byte[] command);

    [DllImport(@"DLL", CallingConvention = CallingConvention.Cdecl)]
    private static extern IntPtr mpv_get_property_string(IntPtr context, byte[] name);

    [DllImport(@"DLL", CallingConvention = CallingConvention.Cdecl)]
    private static extern void mpv_free(IntPtr value);

    [DllImport(@"DLL", CallingConvention = CallingConvention.Cdecl)]
    private static extern IntPtr mpv_wait_event(IntPtr context, double seconds);

    private static byte[] Utf8(string value)
    {
        return Encoding.UTF8.GetBytes(value + "\0");
    }

    public static int Option(IntPtr context, string name, string value)
    {
        return mpv_set_option_string(context, Utf8(name), Utf8(value));
    }

    public static int Command(IntPtr context, string command)
    {
        return mpv_command_string(context, Utf8(command));
    }

    public static string Property(IntPtr context, string name)
    {
        // The client must drain its event queue as playback advances.
        for (int i = 0; i < 4096; i++)
        {
            if (Marshal.ReadInt32(mpv_wait_event(context, 0)) == 0)
                break;
        }
        IntPtr value = mpv_get_property_string(context, Utf8(name));
        if (value == IntPtr.Zero)
            return null;
        try
        {
            int length = 0;
            while (Marshal.ReadByte(value, length) != 0)
                length++;
            byte[] bytes = new byte[length];
            Marshal.Copy(value, bytes, 0, length);
            return Encoding.UTF8.GetString(bytes);
        }
        finally
        {
            mpv_free(value);
        }
    }
}
