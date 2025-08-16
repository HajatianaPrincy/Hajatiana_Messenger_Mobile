<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Group;
use App\Models\Client;

class GroupController extends Controller {

    public function store(Request $request) {
        $request->validate([
            'name' => 'required|string|max:255',
            'members' => 'array'
        ]);

        $group = Group::create(['name' => $request->name]);

        $members = $request->input('members', []);
        if (!is_array($members)) $members = [];

        $group->members()->attach($members);

        return response()->json($group, 201);
    }

    public function index() {
        $groups = Group::with('members')->get();
        return response()->json($groups);
    }

    public function addMember(Request $request, Group $group) {
        $request->validate(['client_id' => 'required|exists:clients,id']);
        if (!$group->members->contains($request->client_id)) {
            $group->members()->attach($request->client_id);
        }
        return response()->json(['message' => 'Membre ajouté']);
    }
}
