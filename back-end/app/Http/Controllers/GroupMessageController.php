<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\GroupMessage;
use App\Models\Group;

class GroupMessageController extends Controller
{

    public function store(Request $request)
    {
        $request->validate([
            'group_id' => 'required|exists:groups,id',
            'sender_id' => 'required|exists:clients,id',
            'content' => 'required|string',
        ]);

        $group = Group::with('members')->findOrFail($request->group_id);

        if (!$group->members->contains($request->sender_id)) {
            return response()->json(['error' => 'Vous n’êtes pas membre de ce groupe'], 403);
        }

        $message = GroupMessage::create([
            'group_id' => $request->group_id,
            'sender_id' => $request->sender_id,
            'content' => $request->content,
        ]);

        $message->load('sender');

        return response()->json($message, 201);
    }

    public function index($groupId, Request $request)
    {
        $request->validate([
            'client_id' => 'required|exists:clients,id',
        ]);

        $group = Group::with('members')->findOrFail($groupId);

        if (!$group->members->contains($request->client_id)) {
            return response()->json(['error' => 'Vous n’êtes pas membre de ce groupe'], 403);
        }

        $messages = GroupMessage::with('sender')
            ->where('group_id', $groupId)
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json($messages);
    }
}
